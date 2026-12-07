"use client";

import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";
import type { ChangeEvent, FocusEvent, FormEvent, KeyboardEvent } from "react";
import { MAX_DESTINATION_LENGTH } from "@/lib/constants/site";
import { searchDestinations } from "@/lib/data/destinations";
import { buildPlanHref } from "@/lib/utils/plan-href";

interface Option {
  key: string;
  label: string;
  hint: string;
  value: string;
}

/**
 * Destination search box. Suggestions come from a small built-in list (no
 * network requests). Any other text is passed on as typed; real location
 * lookup is added in Phase 3.
 */
export function DestinationSearch() {
  const router = useRouter();
  const inputId = useId();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [error, setError] = useState("");

  const trimmed = query.trim();

  const options = useMemo<Option[]>(() => {
    const matches = searchDestinations(trimmed, 6);
    const list: Option[] = matches.map((d) => ({
      key: d.slug,
      label: d.name,
      hint: d.state,
      value: d.name,
    }));
    const hasExact = matches.some((d) => d.name.toLowerCase() === trimmed.toLowerCase());
    if (trimmed && !hasExact) {
      list.push({
        key: "custom",
        label: `Use “${trimmed}”`,
        hint: "Not in the quick list",
        value: trimmed,
      });
    }
    return list;
  }, [trimmed]);

  const go = (value: string) => {
    setOpen(false);
    router.push(buildPlanHref(value));
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
    setActive(-1);
    setError("");
    setOpen(true);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
      return;
    }
    if (options.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => (index + 1) % options.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => (index <= 0 ? options.length - 1 : index - 1));
    }
  };

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const picked = open && active >= 0 ? options[active] : undefined;
    const value = picked ? picked.value : trimmed;
    if (!value) {
      setError("Enter a destination in India, or pick one from the list.");
      setOpen(true);
      return;
    }
    go(value);
  };

  return (
    <form onSubmit={onSubmit} role="search" aria-label="Search destinations" noValidate>
      <label htmlFor={inputId} className="mb-2 block text-base font-medium text-white">
        Where in India do you want to go?
      </label>
      <div onBlur={onBlur} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <input
            id={inputId}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && active >= 0 ? `${listId}-opt-${active}` : undefined}
            aria-describedby={error ? `${inputId}-error` : undefined}
            autoComplete="off"
            maxLength={MAX_DESTINATION_LENGTH}
            placeholder="Try Goa, Rishikesh or Hampi"
            value={query}
            onChange={onChange}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            className="min-h-12 w-full rounded-lg border border-white/20 bg-white px-4 text-base text-monsoon-950 placeholder:text-monsoon-700"
          />
          {open && options.length > 0 ? (
            <ul
              id={listId}
              role="listbox"
              aria-label="Destination suggestions"
              className="absolute left-0 right-0 top-full z-20 mt-2 max-h-72 overflow-auto rounded-lg bg-white py-1 text-monsoon-950 shadow-lg"
            >
              {options.map((option, index) => (
                <li
                  key={option.key}
                  id={`${listId}-opt-${index}`}
                  role="option"
                  aria-selected={index === active}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => go(option.value)}
                  className={`cursor-pointer px-4 py-2.5 ${index === active ? "bg-mist-100" : "hover:bg-mist-50"}`}
                >
                  <span className="font-medium">{option.label}</span>
                  <span className="block text-sm text-monsoon-700">{option.hint}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <button
          type="submit"
          className="min-h-12 rounded-lg bg-marigold-400 px-6 text-base font-semibold text-monsoon-950 transition-colors hover:bg-marigold-300"
        >
          Plan trip
        </button>
      </div>
      {error ? (
        <p id={`${inputId}-error`} role="alert" className="mt-2 text-sm text-marigold-300">
          {error}
        </p>
      ) : null}
    </form>
  );
}
