/**
 * Development state routes.
 *
 * The observatory owns one surface: the local development console. This module
 * publishes the plan and task state on that same server, so there is a single
 * place to look at both the agent fleet and the work being done.
 *
 * The routes are read-only. The CLI owns every mutation.
 */

import type { FastifyInstance } from 'fastify'
import {
  collectNotes,
  describeTasks,
  listBrainNotes,
  listPlans,
  readBrainNote,
  readConfig,
  readPlan,
  renderBrief,
  resolveBriefPlan,
  selectReadyTasks,
} from './plan/index.js'

export interface DevRoutesOptions {
  /** Directory holding the `.dev/` state. */
  rootDir: string
}

/**
 * Build the JSON state snapshot shared by the view and the agent endpoints.
 */
export function buildDevState(rootDir: string) {
  const config = readConfig(rootDir)
  const planIds = listPlans(rootDir)
  const plans = planIds
    .map((planId) => readPlan(rootDir, planId))
    .filter((plan): plan is NonNullable<typeof plan> => plan !== null)

  const planViews = plans.map((plan) => {
    const tasks = describeTasks(plan)
    return {
      packet_id: plan.packet_id,
      packet_type: plan.packet_type,
      status: plan.status,
      title: plan.title ?? plan.packet_id,
      project: plan.projects?.[0]?.code ?? null,
      milestones: (plan.milestones ?? []).map((milestone) => ({
        code: milestone.code,
        title: milestone.title,
        status: milestone.status,
      })),
      counts: {
        total: tasks.length,
        ready: tasks.filter((task) => task.ready).length,
        blocked: tasks.filter((task) => task.blockedBy.length > 0).length,
        completed: tasks.filter((task) => task.status === 'COMPLETED').length,
      },
      tasks,
    }
  })

  const allTasks = planViews.flatMap((plan) => plan.tasks)
  const notes = listBrainNotes(rootDir).map((slug) => {
    const note = readBrainNote(rootDir, slug)
    return {
      slug,
      title: note?.attributes?.title ?? slug,
      tags: note?.attributes?.tags ? note.attributes.tags.split(',') : [],
      status: note?.attributes?.status ?? 'active',
    }
  })

  const { plan: activePlan } = resolveBriefPlan(rootDir, plans)

  return {
    schema_version: 1,
    generated_at: new Date().toISOString(),
    root: rootDir,
    active_plan_id: config.active_plan_id ?? null,
    counts: {
      plans: planViews.length,
      tasks: allTasks.length,
      ready: allTasks.filter((task) => task.ready).length,
      blocked: allTasks.filter((task) => task.blockedBy.length > 0).length,
      completed: allTasks.filter((task) => task.status === 'COMPLETED').length,
      open: allTasks.filter(
        (task) => task.status !== 'COMPLETED' && task.status !== 'LOCKED' && task.status !== 'REJECTED',
      ).length,
    },
    plans: planViews,
    notes,
    active_plan: activePlan?.packet_id ?? null,
  }
}

/**
 * Register the development state routes.
 */
export async function registerDevRoutes(
  app: FastifyInstance,
  options: DevRoutesOptions,
): Promise<void> {
  const { rootDir } = options

  app.get('/api/state', async () => buildDevState(rootDir))

  app.get('/api/brief', async (_request, reply) => {
    const plans = listPlans(rootDir)
      .map((planId) => readPlan(rootDir, planId))
      .filter((plan): plan is NonNullable<typeof plan> => plan !== null)
    const { plan, config } = resolveBriefPlan(rootDir, plans)
    const notes = collectNotes(rootDir)
    reply.header('content-type', 'text/markdown; charset=utf-8')
    return renderBrief({ plan, notes, config })
  })

  app.get('/api/plan/:planId', async (request, reply) => {
    const { planId } = request.params as { planId: string }
    const plan = readPlan(rootDir, planId)
    if (!plan) {
      reply.code(404)
      return { error: 'plan not found', plan_id: planId }
    }
    return plan
  })

  app.get('/api/note/:slug', async (request, reply) => {
    const { slug } = request.params as { slug: string }
    const note = readBrainNote(rootDir, slug)
    if (!note) {
      reply.code(404)
      return { error: 'note not found', slug }
    }
    return note
  })

  app.get('/api/ready', async () => {
    const plans = listPlans(rootDir)
      .map((planId) => readPlan(rootDir, planId))
      .filter((plan): plan is NonNullable<typeof plan> => plan !== null)
    return {
      plans: plans.map((plan) => ({
        packet_id: plan.packet_id,
        ready: selectReadyTasks(plan).map((task) => ({
          code: task.code,
          title: task.title,
          milestone: task.milestone_code,
          validation: task.validation ?? null,
        })),
      })),
    }
  })
}
