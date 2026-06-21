'use server';

import { actionResponse, ActionResult } from '@/lib/action-response';
import { getSession } from '@/lib/auth/server';
import { getDb } from '@/lib/db';
import { creditLogs as creditLogsSchema } from '@/lib/db/schema';
import { getErrorMessage } from '@/lib/error-utils';
import { and, count, desc, eq, ilike, or } from 'drizzle-orm';

export type CreditLog = typeof creditLogsSchema.$inferSelect;

interface ListCreditLogsParams {
  pageIndex?: number;
  pageSize?: number;
  filter?: string;
}

type ListCreditLogsResult = ActionResult<{
  logs: CreditLog[];
  count: number;
}>;

/**
 * Fetches the credit usage history for the currently authenticated user with pagination.
 * @returns An ActionResult containing an array of credit logs, the total count, or an error.
 */
export async function getCreditLogs({
  pageIndex = 0,
  pageSize = 20,
  filter = '',
}: ListCreditLogsParams = {}): Promise<ListCreditLogsResult> {
  const session = await getSession()
  const user = session?.user;
  if (!user) return actionResponse.unauthorized();

  const db = getDb();

  try {
    const userCondition = eq(creditLogsSchema.userId, user.id);
    const escaped = filter.replace(/%/g, '\\%').replace(/_/g, '\\_');
    const searchCondition = escaped
      ? or(
          ilike(creditLogsSchema.notes, `%${escaped}%`),
          ilike(creditLogsSchema.type, `%${escaped}%`)
        )
      : undefined;
    const whereClause = searchCondition
      ? and(userCondition, searchCondition)
      : userCondition;

    const logsQuery = db
      .select()
      .from(creditLogsSchema)
      .where(whereClause)
      .orderBy(desc(creditLogsSchema.createdAt))
      .offset(pageIndex * pageSize)
      .limit(pageSize);

    const totalCountQuery = db
      .select({ value: count() })
      .from(creditLogsSchema)
      .where(whereClause);

    const [data, totalCountResult] = await Promise.all([
      logsQuery,
      totalCountQuery,
    ]);
    const totalCount = totalCountResult[0].value;

    return actionResponse.success({ logs: data || [], count: totalCount ?? 0 });
  } catch (err: any) {
    console.error('Unexpected error fetching credit logs:', err);
    return actionResponse.error(
      getErrorMessage(err) || 'An unexpected server error occurred.'
    );
  }
} 