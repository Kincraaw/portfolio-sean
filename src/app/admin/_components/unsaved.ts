// Y a-t-il une saisie non enregistrée ? Partagé entre le formulaire et le menu.
let unsaved = false;

export function setUnsaved(value: boolean) {
  unsaved = value;
}

/** Vrai si l'on peut quitter la page (rien à perdre, ou perte confirmée). */
export function confirmLeave() {
  return (
    !unsaved ||
    window.confirm("Des modifications ne sont pas enregistrées. Quitter et les perdre ?")
  );
}
