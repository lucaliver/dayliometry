import { mdiClose } from "@mdi/js";
import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";

/** Open for as long as it is mounted. */
export function Dialog({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const opener = document.activeElement;
    dialog.showModal();
    // A native <dialog> does not stop the page behind it from scrolling.
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // The browser can close it without asking, for instance on a repeated back gesture.
      onClose={() => {
        if (!ref.current?.open) onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="thin-scrollbar w-[calc(100vw-1.5rem)] max-w-md animate-fade-in-up rounded-3xl"
    >
      {/* Stays in reach while a long dialog scrolls. */}
      <div className="sticky top-4 z-10 flex h-0 justify-end pr-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-(--color-button) transition-colors hover:bg-(--color-border) active:bg-(--color-border)"
        >
          <Icon path={mdiClose} />
        </button>
      </div>
      <div className="p-6">
        {children}
      </div>
    </dialog>
  );
}
