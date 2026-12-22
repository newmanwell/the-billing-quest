import { useEffect, useRef, useState, type FormEvent } from "react";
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
  notesPath: string;
  onClose: () => void;
}
const CustomerNotes = ({ customer, notesPath, onClose } : CustomerNotesProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [ notes, setNotes ] = useState<Note[]>([]);
  const [ newNoteText, setNewNoteText ] = useState('');
  const [ error, setError ] = useState<string | null>(null);

  const fetchNotes = async () => {
    try {
      const res = await apiFetch(notesPath);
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

  const handleAddNote = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch(notesPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newNoteText }),
      });

      if (!res.ok) {
        throw new Error('Request failed');
      }

      setNewNoteText('');
      fetchNotes();
    } catch (err) {
      console.log(err);
      setError('Failed to add note');
    }
  };

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <>
      <dialog ref={dialogRef} className="customer-notes-dialog" closedby="any" aria-labelledby="customer-notes-title" onClose={onClose}>
        <h1 id="customer-notes-title">{ customer.customer_name } Notes</h1>
        {error && <p role="alert">{error}</p>}
          <form onSubmit={handleAddNote}>
          <textarea
            name="text"
            aria-label="New note"
            placeholder="Add New Note"
            rows={4}
            value={newNoteText}
            onChange={(e) => setNewNoteText(e.target.value)}
            required
          ></textarea>
          <button type="submit">Submit</button>
          <button type="button" onClick={() => dialogRef.current?.close()}>Cancel/Close</button>
        </form>
        <ul className="notes-list">
          {notes.map((note) => (
            <li key={note.id}>
              <p>{note.text}</p>
              <p className="notes-list-timestamp">{new Date(note.created_at).toLocaleString()}</p>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  )
}

export default CustomerNotes;