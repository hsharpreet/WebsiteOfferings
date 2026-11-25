"use client";

import { useRef, useState } from "react";

/** Street address with suggestions from Google Places (Canada). Typing freely always works. */
export function AddressField({
  id = "address",
  value,
  placeholder,
  onChange,
}: {
  id?: string;
  value: string;
  placeholder: string;
  onChange: (v: string) => void;
}) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const session = useRef("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPicked = useRef("");
  const listId = `${id}-suggestions`;

  const lookUp = (text: string) => {
    if (timer.current) clearTimeout(timer.current);
    if (text.trim().length < 4 || text === lastPicked.current) {
      setSuggestions([]);
      return;
    }
    timer.current = setTimeout(async () => {
      try {
        if (!session.current) session.current = crypto.randomUUID();
        const res = await fetch(`/api/places/autocomplete?q=${encodeURIComponent(text)}&session=${session.current}`);
        if (!res.ok) return;
        const body = (await res.json()) as { suggestions?: string[] };
        setSuggestions(body.suggestions ?? []);
        setOpen(true);
      } catch {
        // No suggestions: the person just types the address.
      }
    }, 350);
  };

  return (
    <div className="intake-suggest">
      <input
        id={id}
        className="intake-input"
        type="text"
        placeholder={placeholder}
        maxLength={200}
        autoComplete="off"
        role="combobox"
        aria-expanded={open && suggestions.length > 0}
        aria-controls={listId}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          lookUp(e.target.value);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onFocus={() => setOpen(true)}
      />
      {open && suggestions.length > 0 && (
        <ul id={listId} className="intake-suggest-list" role="listbox">
          {suggestions.map((text) => (
            <li key={text} role="option" aria-selected={false}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  lastPicked.current = text;
                  session.current = "";
                  onChange(text);
                  setSuggestions([]);
                  setOpen(false);
                }}
              >
                {text}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
