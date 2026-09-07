#!/usr/bin/env -S node
import { col, fn, Migration, MigrationCLI, primaryKey, unique, foreignKey } from '@prisma/orm-postgres/migration';
import type { Contract as End } from '../../snapshots/1e8412e162dbbe69f4bb3bf8d07f0280ae67eaab15c34dcf201e67468315428d/contract';
import endContract from '../../snapshots/1e8412e162dbbe69f4bb3bf8d07f0280ae67eaab15c34dcf201e67468315428d/contract.json' with { type: 'json' };

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      // user 테이블 생성
      this.createTable({
        schema: 'public',
        table: 'user',
        columns: [
          col('id', 'serial', { notNull: true }),
          col('email', 'text', { notNull: true }),
          col('username', 'text'),
          col('name', 'text'),
          col('createdAt', 'timestamptz', { notNull: true, default: fn('now()') }),
          col('updatedAt', 'timestamptz', { notNull: true }),
        ],
        constraints: [
          primaryKey(['id']),
          unique(['email']),
        ],
      }),

      // post 테이블 생성
      this.createTable({
        schema: 'public',
        table: 'post',
        columns: [
          col('id', 'serial', { notNull: true }),
          col('title', 'text', { notNull: true }),
          col('content', 'text'),
          col('authorId', 'int4', { notNull: true }),
          col('createdAt', 'timestamptz', { notNull: true, default: fn('now()') }),
          col('updatedAt', 'timestamptz', { notNull: true }),
        ],
        constraints: [
          primaryKey(['id']),
          foreignKey(['authorId'], 'user', ['id']),
        ],
      }),

      // post.authorId 인덱스
      this.createIndex({
        schema: 'public',
        table: 'post',
        index: 'post_authorId_idx_e47547ed',
        columns: ['authorId'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);