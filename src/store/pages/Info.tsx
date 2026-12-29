import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTitle } from '../../core/hooks';
import { getRepository } from '../../core/repository';
import { useFeedback } from '../../core/ui/feedback';
import { useAuth } from '../auth';
import { Notice } from '../components';

const FAQ: [string, string][] = [
  ['How far ahead should I order?', 'Most cakes are ready within 24 hours. Custom and tiered cakes need 2 to 3 days.'],
  ['Do you have eggless cakes?', 'Yes. Use the Eggless filter in the shop to see them.'],
  ['Can I change or cancel an order?', 'You can cancel from My orders while it is Placed or Confirmed.'],
  ['How does delivery work?', 'Pick a date and slot at checkout. Delivery is free above ₹999, otherwise ₹99.'],
];

function Contact() {
  const { user } = useAuth();
  const { toast } = useFeedback();
  const [name, setName] = useState(user?.name ?? '');
  const [msg, setMsg] = useState('');
  const [subject, setSubject] = useState('Other');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (name.trim().length < 2) err.name = 'Enter your name.';
    if (msg.trim().length < 10) err.msg = 'Please write at least 10 characters.';
    setErrors(err);
    if (Object.keys(err).length) return;
    const repo = await getRepository('enquiries');
    repo.create({ title: `${subject} enquiry from ${name.trim()}`, contactName: name.trim(), channel: 'Website', status: 'New', subject, receivedOn: new Date().toISOString().slice(0, 10), state: 'Karnataka', district: 'Bengaluru Urban', message: msg.trim() });
    toast('Message sent', 'success');
    setSent(true);
  };
  if (sent) return <Notice title="Thanks, we got your message" action={<Link className="btn btn-primary" to="/">Back home</Link>}>We usually reply within a few hours.</Notice>;
  return (
    <form className="box" onSubmit={submit} noValidate>
      <div className="field"><label htmlFor="c-n">Your name</label><input id="c-n" value={name} onChange={(e) => setName(e.target.value)} />{errors.name && <span className="err" role="alert">{errors.name}</span>}</div>
      <div className="field"><label htmlFor="c-s">Subject</label>
        <select id="c-s" value={subject} onChange={(e) => setSubject(e.target.value)}>{['Custom Cake', 'Bulk Order', 'Pricing', 'Delivery Area', 'Wedding', 'Allergy Query', 'Other'].map((s) => <option key={s}>{s}</option>)}</select></div>
      <div className="field"><label htmlFor="c-m">Message</label><textarea id="c-m" rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} />{errors.msg && <span className="err" role="alert">{errors.msg}</span>}</div>
      <button type="submit" className="btn btn-primary">Send message</button>
    </form>
  );
}

export default function Info() {
  const { page } = useParams();
  useTitle(page ? page[0].toUpperCase() + page.slice(1) : 'Info');
  let body;
  switch (page) {
    case 'about':
      body = <><h1>About SweetSlot</h1><p>SweetSlot is a neighbourhood bakery network. We bake cakes to order, make chocolates by hand and pack gift boxes for every occasion.</p><p><Link to="/shop">Browse the shop →</Link></p></>;
      break;
    case 'delivery':
      body = <><h1>Delivery & pickup</h1><p>Choose home delivery or free store pickup. Delivery is ₹99, and free above ₹999. Slots: 9am-12pm, 12pm-3pm, 3pm-6pm, 6pm-9pm.</p><p><Link to="/track">Track an order →</Link></p></>;
      break;
    case 'faq':
      body = <><h1>Frequently asked questions</h1>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</>;
      break;
    case 'terms':
      body = <><h1>Terms</h1><p>This is a demo store. No payment is taken and nothing is delivered. Data is stored only in your browser.</p></>;
      break;
    case 'contact':
      body = <><h1>Contact us</h1><Contact /></>;
      break;
    default:
      return <Notice title="Page not found" action={<Link className="btn btn-primary" to="/">Back home</Link>} />;
  }
  return <div className="prose">{body}</div>;
}
