import type { Tone } from './types';

const DANGER = /(failed|overdue|rejected|cancel|declined|blacklisted|blocked|offline|broken|disputed|void|lost|unpaid|bounced|alarm|flagged|removed|no show|sold out|critical|high|negative|suspended|expired)/i;
const WARN = /(pending|moderate|partial|delayed|review|medium|limited|low stock|filling fast|maintenance|defrosting|on hold|paused|trial|quoted|scheduled|temporarily|renovating|testing|draft|requested|queried|rework|neutral|on leave|probation)/i;
const OK = /(delivered|completed|active|available|operational|approved|paid|success|published|resolved|open|passed|confirmed|ready|processed|normal|reconciled|rewarded|converted|settled|reviewed|posted|in stock|live|vip|positive|safe|\bverified|received|sent|closed|actioned|available|subscribed)/i;
const INFO = /(placed|baking|packed|loading|on route|out for delivery|in transit|submitted|new|booked|reserved|mixing|cooling|decorating|in design|in progress|on delivery|invited|signed up|first order|planned|shipped|assigned|replied|investigating|in use|on order|low)/i;

export function toneFor(value: string): Tone {
  if (!value) return 'neutral';
  if (/^(low|minor|none)$/i.test(value)) return 'ok';
  if (/^closed$/i.test(value)) return 'neutral';
  if (DANGER.test(value)) return 'danger';
  if (WARN.test(value)) return 'warn';
  if (OK.test(value)) return 'ok';
  if (INFO.test(value)) return 'info';
  return 'neutral';
}

export function isClosedStatus(value: string): boolean {
  return /(delivered|completed|closed|cancel|rejected|refunded|redeemed|void|lost|declined|expired|ended|resolved|retired|discontinued|processed|paid|reconciled)/i.test(value);
}
