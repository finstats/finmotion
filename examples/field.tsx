import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/field';

export function InviteForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sentTo, setSentTo] = useState('');

  function send(event: FormEvent) {
    event.preventDefault();
    const valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
    setError(valid ? '' : 'That is not an address: it needs an @ and a domain.');
    setSentTo(valid ? email : '');
  }

  return (
    <form onSubmit={send} noValidate style={{ display: 'grid', gap: 14, justifyItems: 'start' }}>
      <FormField
        id="invite-email"
        label="E-mail"
        type="email"
        placeholder="you@example.org"
        help="Where the invitation goes."
        error={error}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <Button type="submit" variant="primary">Send the invitation</Button>
      <p aria-live="polite">{sentTo && `On its way to ${sentTo}.`}</p>
    </form>
  );
}
