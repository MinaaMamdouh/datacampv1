import type { Pair } from '../index'

export const admin: Record<string, Pair> = {
  // cohort feedback (the admin side of the feedback box)
  'adminfb.title': ['آراء الدفعة', 'Cohort feedback'],
  'adminfb.subtitle': [
    'كل رأي وصل، وإجابات الأسئلة التلاتة جنبه. اللي مش موافق على الاستخدام مينفعش ينشر من هنا.',
    'Every submission with its three answers beside it. Anything not consented to cannot be published from here.',
  ],
  'adminfb.total': ['إجمالي الآراء', 'Total feedback'],
  'adminfb.consented': ['موافق على الاستخدام', 'Consented'],
  'adminfb.published': ['منشور', 'Published'],
  'adminfb.emptyTitle': ['لسه محدش بعت رأيه.', 'No feedback yet.'],
  'adminfb.emptyBody': [
    'أول ما حد يكتب رأيه هتلاقيه هنا بكل إجاباته.',
    'The first submission lands here with all its answers.',
  ],
  'adminfb.consent': ['الاستخدام', 'Consent'],
  'adminfb.consentYes': ['موافق', 'Given'],
  'adminfb.consentNo': ['قراءة بس', 'Read only'],
  'adminfb.who': ['النسبة', 'Attribution'],
  'adminfb.where': ['مسموح فين', 'Allowed where'],
  'adminfb.anon': ['من غير اسم', 'Anonymous'],
  'adminfb.publish': ['علّمه كمنشور', 'Mark as published'],
  'adminfb.unpublish': ['رجّعه مش منشور', 'Mark as unpublished'],
  'adminfb.blocked': [
    'مش موافق على الاستخدام أو مسموح للأدمن بس، فمينفعش ينشر.',
    'Not consented, or admin only, so it cannot be published.',
  ],
  'adminfb.isPublished': ['منشور', 'Published'],
  'adminfb.notPublished': ['مش منشور', 'Not published'],
  'adminfb.errBlocked': ['الرأي ده مش مسموح نشره.', 'This feedback is not cleared for publishing.'],
  'adminfb.byName': ['باسم {name}', 'as {name}'],
}
