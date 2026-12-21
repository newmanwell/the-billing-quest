import { useEffect, useRef } from "react";

interface ActiveCustomer {
  id: number;
  customer_name: string;
}

interface CustomerNotesProps {
  customer: ActiveCustomer;
  onClose: () => void;
}
const CustomerNotes = ({ customer, onClose } : CustomerNotesProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <>
      <dialog ref={dialogRef} closedby="any" aria-labelledby="edit-customer-title" onClose={onClose}>
        <h1>{ customer.customer_name } Notes</h1>
        <form>
          <textarea></textarea>
          <button>Submit</button>
          <button type="button" onClick={() => dialogRef.current?.close()}>Cancel</button>
        </form>
      </dialog>
    </>
  )
}

export default CustomerNotes;