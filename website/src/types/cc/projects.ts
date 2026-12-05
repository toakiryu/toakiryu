import { z } from 'astro/zod';
import { reference } from 'astro:content';

export const ccProjectSchema = z.object({
  // プロジェクトコンテンツを一般公開するか
  public: z.boolean().default(false),

  // 代表的なプロジェクトとして優先的に掲載するか
  featured: z.boolean().default(false),

  // プロジェクトの名称
  title: z.string().min(1),

  // プロジェクトの概要・説明
  description: z.string().min(1),

  // コンテンツの作成者を識別するID
  author: reference('authors'),

  // プロジェクトの開発・運営主体となる組織
  organization: z.string().optional(),

  // プロジェクトの開発形態
  project_type: z
    .enum(['personal', 'collaborative', 'organizational'])
    .optional(),

  // プロジェクトの現在の開発・運用状況
  status: z.enum([
    'planned',
    'in-development',
    'active',
    'maintenance',
    'paused',
    'completed',
    'archived',
  ]),

  // プロジェクト内における自身の役割
  roles: z.array(z.string().min(1)).default([]),

  // 自身が担当した業務・機能・具体的な貢献内容
  contributions: z.array(z.string().min(1)).default([]),

  // プロジェクトの分類・特徴を表すタグ
  tags: z.array(z.string().min(1)).default([]),

  // プロジェクトで使用した技術・言語・フレームワーク
  technologies: z.array(z.string().min(1)).default([]),

  // プロジェクトの作成日・開始日
  created_at: z.coerce.date(),

  // プロジェクトコンテンツの最終更新日
  updated_at: z.coerce.date().optional(),

  // プロジェクトの開発完了日
  completed_at: z.coerce.date().optional(),

  // プロジェクトに適用されるライセンス（SPDX識別子など）
  license: z.string().optional(),

  // ソースコードのリポジトリ情報
  sourcecode: z
    .object({
      // リポジトリのホスティングサービス
      provider: z.enum(['github', 'gitlab', 'bitbucket', 'codeberg']),

      // リポジトリを所有する組織名またはユーザー名
      org: z.string().min(1),

      // リポジトリ名
      repo: z.string().min(1),
    })
    .optional(),

  // プロジェクトの公式サイト・サービスのURL
  website: z.url().optional(),

  // ドキュメントや関連サービスなどへの外部リンク
  links: z
    .array(
      z.object({
        // リンクの表示名
        label: z.string().min(1),

        // リンク先のURL
        url: z.url(),
      }),
    )
    .default([]),
});

// バリデーション後のプロジェクトデータの型
export type CCProject = z.infer<typeof ccProjectSchema>;
