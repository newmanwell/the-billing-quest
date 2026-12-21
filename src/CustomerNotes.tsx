import { useEffect, useRef, useState } from "react";
import { apiFetch } from './api';

interface ActiveCustomer {
  id: number;
  customer_name: string;
}

interface Note {
  id: number;
  active_customer_id: number;
  text: string;
  created_at: string;
}

interface CustomerNotesProps {
  customer: ActiveCustomer;
  onClose: () => void;
}
const CustomerNotes = ({ customer, onClose } : CustomerNotesProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [ notes, setNotes ] = useState<Note[]>([]);
  const [ error, setError ] = useState<string | null>(null);

  const fetchNotes = async () => {
    try {
      const res = await apiFetch(`/active-customers/${customer.id}/notes`);
      const data = await res.json();
      setNotes(data);
    } catch(err) {
      console.log(err)
      setError('Failed to Load Notes')
    }
  }

  useEffect(() => {
    fetchNotes();
  }, []);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <>
      <dialog ref={dialogRef} closedby="any" aria-labelledby="customer-notes-title" onClose={onClose}>
        <h1 id="customer-notes-title">{ customer.customer_name } Notes</h1>
        {error && <p role="alert">{error}</p>}
          <form>
          <textarea></textarea>
          <button>Submit</button>
          <button type="button" onClick={() => dialogRef.current?.close()}>Cancel</button>
        </form>
        <ul>
          {notes.map((note) => (
            <li key={note.id}>
              <p>{note.text}</p>
              <p>{new Date(note.created_at).toLocaleString()}</p>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  )
}

export default CustomerNotes;