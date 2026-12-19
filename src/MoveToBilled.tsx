import { useEffect, useRef, useState, type FormEvent } from 'react';
import { apiFetch } from './api';

interface ActiveCustomer {
  id: number;
  customer_name: string;
  location: string;
  description: string;
  date_onsite: string;
  date_leave_site: string;
}

interface MoveToBilledProps {
  customer: ActiveCustomer;
  onClose: () => void;
  onMoved: () => void;
}

const MoveToBilled = ({ customer, onClose, onMoved }: MoveToBilledProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [dateBilled, setDateBilled] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch(`/active-customers/${customer.id}/move-to-billed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dateBilled }),
      });

      if (!res.ok) {
        throw new Error('Request failed');
      }

      onMoved();
      dialogRef.current?.close();
    } catch (err) {
      console.log(err);
      setError('Failed to move customer to billed');
    }
  };

  return (
    <dialog ref={dialogRef} closedby="any" aria-labelledby="move-to-billed-title" onClose={onClose}>
      <h2 id="move-to-billed-title">Move to billed</h2>
      {error && <p role="alert">{error}</p>}
      <form onSubmit={handleSubmit}>
        <label>
          Date Billed
          <input
            className="edit-input"
            type="date"
            name="dateBilled" value={dateBilled}
            onChange={(e) => setDateBilled(e.target.value)}
            required
            />
        </label>
        <div>
          <button type="submit">Submit</button>
          <button type="button" onClick={() => dialogRef.current?.close()}>Cancel</button>
        </div>
      </form>
    </dialog>
  )
}

export default MoveToBilled;