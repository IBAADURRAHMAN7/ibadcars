import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

export default function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onCancel, busy }) {
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="dialog-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="sheet-backdrop" onClick={onCancel} />
          <motion.div
            className="dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            initial={{ scale: 0.94, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          >
            <h2 id="dialog-title">{title}</h2>
            {body && <p>{body}</p>}
            <div className="dialog__actions">
              <button type="button" className="btn btn--quiet" onClick={onCancel} disabled={busy}>
                Cancel
              </button>
              <button type="button" className="btn btn--danger" onClick={onConfirm} disabled={busy} autoFocus>
                {busy ? 'Working…' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
