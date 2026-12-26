/** The few steps that need the phone itself (Google, mail, calls, files) say so instead. */
export const demoNote = () => {
  window.dispatchEvent(new CustomEvent("demo-note"));
};
