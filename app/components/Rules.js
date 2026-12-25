"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/** Правила игры: кнопка в шапке игры, сам текст в отдельном окне */
export default function Rules({ children }) {
  const box = useRef(null), [slot, setSlot] = useState(null);
  useEffect(() => { setSlot(document.getElementById("rules-slot")); }, []);
  return (
    <>
      {slot && createPortal(<button type="button" onClick={() => { box.current.showModal(); box.current.focus(); box.current.scrollTop = 0; }}>Правила</button>, slot)}
      <dialog className="rules" ref={box} tabIndex={-1} aria-label="Правила" onClick={(e) => { if (e.target === box.current) box.current.close(); }}>
        <div className="rules-in">
          <h2>Правила</h2>
          {children}
          <form method="dialog"><button className="go">Понятно</button></form>
        </div>
      </dialog>
    </>
  );
}
