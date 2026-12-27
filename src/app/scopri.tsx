import { Redirect } from 'expo-router';

// Il vecchio indirizzo della pagina "Altro": i link già condivisi continuano a funzionare.
export default function Scopri() {
  return <Redirect href="/altro" />;
}
