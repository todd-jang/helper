"""Yoga pose estimation service (bonus T13).

Transcribed 1:1 from the MPII pose-estimation notebook classes
(reconstructed in /Users/robotjang/spatial-multimodal-2mo/scripts/reconstruct_pose_model.py):
BottleneckBlock / HourglassModule / LinearLayer / StackedHourglassNetwork
+ argmax/sub-pixel keypoint extraction + MPII 16 joint names.

CLI:
    python pose_service.py --image <path> [--weights <path>]

Outputs a JSON object on stdout:
    { label, feedback, keypoints: [{name,x,y,score}], used_joints: bool }

The model weight lives OUTSIDE the repo (~/Downloads/poseEstimate/...) and is
not committed. The label classification uses angle + distance heuristics on the
16 MPII joints (y grows downward, coordinates normalized to [0,1]).
"""

from __future__ import annotations

import argparse
import json
import math
import os
import sys

import torch
import torch.nn as nn
import torch.nn.functional as F


class BottleneckBlock(nn.Module):
    def __init__(self, in_channels, filters, stride=1, downsample=False):
        super(BottleneckBlock, self).__init__()
        self.downsample = downsample
        if self.downsample:
            self.downsample_conv = nn.Conv2d(in_channels, filters, kernel_size=1, stride=stride, bias=False)
        self.bn1 = nn.BatchNorm2d(in_channels, momentum=0.9)
        self.relu = nn.ReLU(inplace=True)
        self.conv1 = nn.Conv2d(in_channels, filters // 2, kernel_size=1, stride=1, padding=0, bias=False)
        self.bn2 = nn.BatchNorm2d(filters // 2, momentum=0.9)
        self.conv2 = nn.Conv2d(filters // 2, filters // 2, kernel_size=3, stride=stride, padding=1, bias=False)
        self.bn3 = nn.BatchNorm2d(filters // 2, momentum=0.9)
        self.conv3 = nn.Conv2d(filters // 2, filters, kernel_size=1, stride=1, padding=0, bias=False)

    def forward(self, x):
        identity = x
        if self.downsample:
            identity = self.downsample_conv(x)
        out = self.bn1(x)
        out = self.relu(out)
        out = self.conv1(out)
        out = self.bn2(out)
        out = self.relu(out)
        out = self.conv2(out)
        out = self.bn3(out)
        out = self.relu(out)
        out = self.conv3(out)
        out += identity
        return out


class HourglassModule(nn.Module):
    def __init__(self, order, filters, num_residual):
        super(HourglassModule, self).__init__()
        self.order = order
        self.up1_0 = BottleneckBlock(in_channels=filters, filters=filters, stride=1, downsample=False)
        self.up1_blocks = nn.Sequential(*[
            BottleneckBlock(in_channels=filters, filters=filters, stride=1, downsample=False)
            for _ in range(num_residual)
        ])
        self.pool = nn.MaxPool2d(kernel_size=2, stride=2)
        self.low1_blocks = nn.Sequential(*[
            BottleneckBlock(in_channels=filters, filters=filters, stride=1, downsample=False)
            for _ in range(num_residual)
        ])
        if order > 1:
            self.low2 = HourglassModule(order - 1, filters, num_residual)
        else:
            self.low2_blocks = nn.Sequential(*[
                BottleneckBlock(in_channels=filters, filters=filters, stride=1, downsample=False)
                for _ in range(num_residual)
            ])
        self.low3_blocks = nn.Sequential(*[
            BottleneckBlock(in_channels=filters, filters=filters, stride=1, downsample=False)
            for _ in range(num_residual)
        ])
        self.upsample = nn.Upsample(scale_factor=2, mode='nearest')

    def forward(self, x):
        up1 = self.up1_0(x)
        up1 = self.up1_blocks(up1)
        low1 = self.pool(x)
        low1 = self.low1_blocks(low1)
        if self.order > 1:
            low2 = self.low2(low1)
        else:
            low2 = self.low2_blocks(low1)
        low3 = self.low3_blocks(low2)
        up2 = self.upsample(low3)
        return up2 + up1


class LinearLayer(nn.Module):
    def __init__(self, in_channels, out_channels):
        super(LinearLayer, self).__init__()
        self.conv = nn.Conv2d(in_channels, out_channels, kernel_size=1, stride=1, padding=0, bias=False)
        self.bn = nn.BatchNorm2d(out_channels, momentum=0.9)
        self.relu = nn.ReLU(inplace=True)
        nn.init.kaiming_normal_(self.conv.weight, mode='fan_out', nonlinearity='relu')

    def forward(self, x):
        x = self.conv(x)
        x = self.bn(x)
        x = self.relu(x)
        return x


class StackedHourglassNetwork(nn.Module):
    def __init__(self, input_shape=(256, 256, 3), num_stack=4, num_residual=1, num_heatmap=16):
        super(StackedHourglassNetwork, self).__init__()
        self.num_stack = num_stack
        in_channels = input_shape[2]
        self.conv1 = nn.Conv2d(in_channels, 64, kernel_size=7, stride=2, padding=3, bias=False)
        self.bn1 = nn.BatchNorm2d(64, momentum=0.9)
        self.relu = nn.ReLU(inplace=True)
        self.bottleneck1 = BottleneckBlock(in_channels=64, filters=128, stride=1, downsample=True)
        self.pool = nn.MaxPool2d(kernel_size=2, stride=2)
        self.bottleneck2 = BottleneckBlock(in_channels=128, filters=128, stride=1, downsample=False)
        self.bottleneck3 = BottleneckBlock(in_channels=128, filters=256, stride=1, downsample=True)

        self.hourglass_modules = nn.ModuleList()
        self.residual_modules = nn.ModuleList()
        self.linear_layers = nn.ModuleList()
        self.heatmap_convs = nn.ModuleList()
        self.intermediate_convs = nn.ModuleList()
        self.intermediate_outs = nn.ModuleList()

        for i in range(num_stack):
            self.hourglass_modules.append(HourglassModule(order=4, filters=256, num_residual=num_residual))
            self.residual_modules.append(nn.Sequential(*[
                BottleneckBlock(in_channels=256, filters=256, stride=1, downsample=False)
                for _ in range(num_residual)
            ]))
            self.linear_layers.append(LinearLayer(in_channels=256, out_channels=256))
            self.heatmap_convs.append(nn.Conv2d(256, num_heatmap, kernel_size=1, stride=1, padding=0))
            if i < num_stack - 1:
                self.intermediate_convs.append(nn.Conv2d(256, 256, kernel_size=1, stride=1, padding=0))
                self.intermediate_outs.append(nn.Conv2d(num_heatmap, 256, kernel_size=1, stride=1, padding=0))

    def forward(self, x):
        x = self.conv1(x)
        x = self.bn1(x)
        x = self.relu(x)
        x = self.bottleneck1(x)
        x = self.pool(x)
        x = self.bottleneck2(x)
        x = self.bottleneck3(x)

        outputs = []
        for i in range(self.num_stack):
            hg = self.hourglass_modules[i](x)
            res = self.residual_modules[i](hg)
            lin = self.linear_layers[i](res)
            heatmap = self.heatmap_convs[i](lin)
            outputs.append(heatmap)
            if i < self.num_stack - 1:
                inter1 = self.intermediate_convs[i](lin)
                inter2 = self.intermediate_outs[i](heatmap)
                x = inter1 + inter2
        return outputs


MPII_JOINT_NAMES = [
    'R_ANKLE', 'R_KNEE', 'R_HIP', 'L_HIP', 'L_KNEE', 'L_ANKLE',
    'PELVIS', 'THORAX', 'UPPER_NECK', 'HEAD_TOP',
    'R_WRIST', 'R_ELBOW', 'R_SHOULDER', 'L_SHOULDER', 'L_ELBOW', 'L_WRIST',
]

DEFAULT_WEIGHTS = '/Users/robotjang/Downloads/poseEstimate/model-epoch-2-loss-1.2050.pt'


def load_state_dict_verbose(model: nn.Module, ckpt: dict) -> None:
    state_dict = ckpt.get('state_dict', ckpt) if isinstance(ckpt, dict) else ckpt
    model.load_state_dict(state_dict, strict=True)


def extract_keypoints_from_heatmap(heatmaps: torch.Tensor) -> tuple[torch.Tensor, torch.Tensor]:
    """(H,W,C) -> (C,2) normalized coords + (C,) peak confidences."""
    H, W, C = heatmaps.shape
    flattened = heatmaps.reshape(-1, C)
    indices = torch.argmax(flattened, dim=0)
    peak_vals = flattened.max(dim=0).values
    y = indices // W
    x = indices - W * y

    heatmaps_permuted = heatmaps.permute(2, 0, 1)
    padded = F.pad(heatmaps_permuted, (1, 1, 1, 1)).permute(1, 2, 0)

    adjusted = []
    for i in range(C):
        mx, my = int(x[i].item()) + 1, int(y[i].item()) + 1
        patch = padded[my - 1:my + 2, mx - 1:mx + 2, i].clone()
        patch[1, 1] = 0
        flat = patch.reshape(-1)
        idx = int(torch.argmax(flat).item())
        dx = (idx % 3 - 1) / 4.0
        dy = (idx // 3 - 1) / 4.0
        adjusted.append((x[i].item() + dx, y[i].item() + dy))

    adj = torch.tensor(adjusted).clamp(0, H)
    normalized = adj / H
    return normalized, peak_vals


def build_model() -> StackedHourglassNetwork:
    return StackedHourglassNetwork(
        input_shape=(256, 256, 3), num_stack=4, num_residual=1, num_heatmap=16,
    )


def load_model(weights_path: str) -> StackedHourglassNetwork:
    model = build_model()
    ckpt = torch.load(weights_path, map_location='cpu', weights_only=False)
    load_state_dict_verbose(model, ckpt)
    model.eval()
    return model


def joint_angle(a: tuple[float, float], b: tuple[float, float], c: tuple[float, float]) -> float:
    """Angle at joint b formed by vectors b->a and b->c, in degrees [0,180]."""
    v1 = (a[0] - b[0], a[1] - b[1])
    v2 = (c[0] - b[0], c[1] - b[1])
    l1 = math.hypot(*v1)
    l2 = math.hypot(*v2)
    if l1 < 1e-6 or l2 < 1e-6:
        return 0.0
    cos = max(-1.0, min(1.0, (v1[0] * v2[0] + v1[1] * v2[1]) / (l1 * l2)))
    return math.degrees(math.acos(cos))


def visible(kp: dict, names: list[str], min_score: float) -> bool:
    return all(kp[n]['score'] > min_score for n in names)


BORDER = 0.03


def is_degen(kp, name: str) -> bool:
    """Joint collapsed to the image border (MPII heatmap corner argmax artifact)."""
    jp = kp[name]
    return jp['x'] < BORDER or jp['x'] > 1 - BORDER or jp['y'] < BORDER or jp['y'] > 1 - BORDER


def classify(kp) -> tuple[str, str, str]:
    """Return (label, feedback, detail). Heuristics on normalized MPII joints."""

    def p(name):
        return (kp[name]['x'], kp[name]['y'])

    trunk_pts = ['PELVIS', 'THORAX', 'UPPER_NECK',
                 'R_SHOULDER', 'L_SHOULDER', 'R_ELBOW', 'L_ELBOW',
                 'R_WRIST', 'L_WRIST']
    if not all(not is_degen(kp, n) for n in trunk_pts):
        return 'No pose detected', \
            'Stand facing the camera with your whole body in frame, then try again.', \
            'trunk/arm joints collapsed to image border'

    if is_degen(kp, 'PELVIS') or not visible(kp, ['PELVIS', 'THORAX'], 0.0):
        return 'No pose detected', \
            'Move back so your full body is visible from head to feet.', \
            'pelvis joint not visible (full body frame required)'

    pelvis, thorax = p('PELVIS'), p('THORAX')
    neck = p('UPPER_NECK')

    trunk_dx = abs(thorax[0] - pelvis[0])
    trunk_dy = abs(thorax[1] - pelvis[1])
    trunk_vertical = trunk_dx / max(trunk_dy, 1e-4) < 0.5
    trunk_len = math.hypot(thorax[0] - pelvis[0], thorax[1] - pelvis[1])

    torso_angle = math.degrees(math.atan2(neck[1] - pelvis[1], neck[0] - pelvis[0]))
    torso_horizontal = 35.0 < torso_angle < 155.0 and trunk_dy < trunk_dx * 0.9

    rs, re, rw = p('R_SHOULDER'), p('R_ELBOW'), p('R_WRIST')
    ls, le, lw = p('L_SHOULDER'), p('L_ELBOW'), p('L_WRIST')
    r_elbow_angle = joint_angle(rs, re, rw)
    l_elbow_angle = joint_angle(ls, le, lw)

    arms_up_right = (rw[1] < re[1]) and ((rw[1] - rs[1]) < -0.08) and r_elbow_angle > 130.0
    arms_up_left = (lw[1] < le[1]) and ((lw[1] - ls[1]) < -0.08) and l_elbow_angle > 130.0
    arms_up = arms_up_right and arms_up_left

    arms_horiz_right = abs(re[1] - rs[1]) < 0.1 and abs(rw[1] - rs[1]) < 0.12
    arms_horiz_left = abs(le[1] - ls[1]) < 0.1 and abs(lw[1] - ls[1]) < 0.12

    spread_x = abs(rw[0] - lw[0])
    arms_stretched = (r_elbow_angle > 140.0 and l_elbow_angle > 140.0)

    hip = None
    leg = None
    leg_names = ['R_KNEE', 'L_KNEE', 'R_ANKLE', 'L_ANKLE']
    if (not any(is_degen(kp, n) for n in leg_names)
            and visible(kp, leg_names, 0.05)):
        r_hip = p('R_HIP')
        r_knee = p('R_KNEE')
        r_ankle = p('R_ANKLE')
        l_hip = p('L_HIP')
        l_knee = p('L_KNEE')
        l_ankle = p('L_ANKLE')
        leg_angle = min(
            joint_angle(r_hip, r_knee, r_ankle),
            joint_angle(l_hip, l_knee, l_ankle),
        )
        ankle_spread = abs(r_ankle[0] - l_ankle[0])
        hip = (r_hip, l_hip)
        leg = (r_knee, l_knee, r_ankle, l_ankle, leg_angle, ankle_spread)

    # Downward Dog: inverted V - hips highest, hands+feet on floor.
    if trunk_dy < trunk_dx * 1.3 and pelvis[1] < thorax[1] and pelvis[1] < neck[1]:
        return 'Downward Dog', \
            'Lift your hips toward the ceiling, press your hands into the mat, and keep your spine long.', \
            'hips above shoulders (inverted V)'

    # Child's Pose: torso folded forward over horizontal legs.
    if leg and torso_horizontal and leg[4] > 90.0 and leg[5] < 0.25:
        return "Child's Pose", \
            'Walk your hands forward, sit back on your heels, and let your forehead rest on the mat.', \
            'folded torso over seated hips'

    # Tree: standing tall, one leg raised, arms overhead.
    if trunk_vertical and arms_up and leg:
        lifted = leg[1][1] > leg[3][1] + 0.05 or leg[2][1] > leg[0][1] + 0.05
        if lifted:
            return 'Tree Pose', \
                'Press the sole of your raised foot into your inner thigh and find a steady gaze point.', \
                'vertical trunk + arms overhead + lifted leg'

    # Mountain base applies with arms overhead or neutral at the sides.
    if trunk_vertical and arms_up:
        return 'Mountain Pose', \
            'Keep your shoulders relaxed, engage your core, and reach your fingertips to the sky.', \
            'vertical trunk + arms overhead'

    if trunk_vertical:
        return 'Mountain Pose', \
            'Stand tall with your feet hip-width apart, lengthen your spine, and breathe evenly.', \
            'vertical trunk (standing tall)'

    # Warrior II: wide stance + both arms horizontal.
    if arms_horiz_right and arms_horiz_left and arms_stretched and spread_x > 0.25:
        return 'Warrior II', \
            'Bend your front knee over your ankle, keep your arms long, and gaze past your front fingers.', \
            'wide stance + horizontal arms'

    return 'Neutral Stance', \
        'Soften your knees, stack your hips over your ankles, and breathe slowly and evenly.', \
        'no strong pose signature'


def predict(image_path: str, weights_path: str) -> dict:
    from PIL import Image
    import torchvision.transforms as transforms

    model = load_model(weights_path)
    image = Image.open(image_path).convert('RGB')
    preprocess = transforms.Compose([
        transforms.Resize((256, 256)),
        transforms.ToTensor(),
        transforms.Lambda(lambda x: x * 2 - 1),
    ])
    inputs = preprocess(image).unsqueeze(0)
    with torch.no_grad():
        out = model(inputs)
    heatmap_tensor = out[-1].squeeze(0).detach().cpu().permute(1, 2, 0)
    coords, scores = extract_keypoints_from_heatmap(heatmap_tensor)

    kp = {}
    for i, name in enumerate(MPII_JOINT_NAMES):
        kp[name] = {
            'x': round(float(coords[i, 0]), 4),
            'y': round(float(coords[i, 1]), 4),
            'score': round(float(scores[i]), 4),
        }
    label, feedback, detail = classify(kp)
    return {
        'label': label,
        'feedback': feedback,
        'detail': detail,
        'keypoints': kp,
        'weights': os.path.basename(weights_path),
    }


def main() -> int:
    parser = argparse.ArgumentParser(description='Yoga pose estimation (bonus T13)')
    parser.add_argument('--image', required=True, help='path to input image')
    parser.add_argument('--weights', default=DEFAULT_WEIGHTS, help='pose checkpoint path')
    args = parser.parse_args()

    result = predict(args.image, args.weights)
    print(json.dumps(result, ensure_ascii=False))
    return 0


if __name__ == '__main__':
    sys.exit(main())