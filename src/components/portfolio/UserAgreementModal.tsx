"use client";

import { AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  ModalBackdropMotion,
  ModalPanelMotion,
} from "@/components/ui/MotionPrimitives";

interface UserAgreementModalProps {
  agreement: string;
  open: boolean;
  onClose: () => void;
}

function splitAgreementParagraphs(content: string): string[] {
  return content
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);
}

export function UserAgreementModal({
  agreement,
  open,
  onClose,
}: UserAgreementModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const paragraphs = splitAgreementParagraphs(agreement);

  useEffect(() => {
    if (!open) {
      return;
    }

    previouslyFocusedRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = originalOverflow;
      previouslyFocusedRef.current?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, open]);

  function handleDialogKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (event.key !== "Tab" || !dialogRef.current) {
      return;
    }

    const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
    );

    if (focusable.length === 0) {
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (!first || !last) {
      return;
    }

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
      return;
    }

    if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {open ? (
        <ModalBackdropMotion className="fixed inset-0 z-modal flex items-end justify-center bg-overlay-modal p-0 sm:items-center sm:p-4">
          <button
            type="button"
            aria-label="Close user agreement"
            className="absolute inset-0 cursor-default"
            onClick={onClose}
          />
          <ModalPanelMotion className="relative z-modal flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-lg border border-border-subtle bg-bg-surface sm:rounded-lg">
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              onKeyDown={handleDialogKeyDown}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="flex items-start justify-between gap-3 px-4 py-4 sm:px-6">
                <h2
                  id={titleId}
                  className="min-w-0 text-center text-lg font-medium tracking-wide text-accent-primary uppercase sm:flex-1"
                >
                  User Agreement
                </h2>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md text-text-secondary transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
                  aria-label="Close"
                >
                  <X aria-hidden="true" className="size-5" />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 pb-6 sm:px-8">
                <div className="mx-auto flex max-w-2xl flex-col gap-4 text-center">
                  {paragraphs.map((paragraph, index) => (
                    <p
                      key={`${index}-${paragraph.slice(0, 24)}`}
                      className="whitespace-pre-line text-sm leading-normal text-text-secondary sm:text-base"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </ModalPanelMotion>
        </ModalBackdropMotion>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
