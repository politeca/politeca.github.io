// Voti già certi ma non ancora pubblicati negli archivi ufficiali: tra il voto in Aula e i dati del Senato
// possono passare ore. Si scrivono a mano, solo dopo averli controllati su più testate.
// Appena arrivano i dati ufficiali questi non si usano più: si possono lasciare qui senza problemi.
export type Anticipo = {
  ddl: string; // codice della legge nei dati del Senato
  data: string;
  stato: 'approvato' | 'appr. con modificaz' | 'appr. def. non pubbl';
  tappa: number;
  favorevoli: number; contrari: number; astenuti: number;
  fonte: { nome: string; url: string };
};

export const ANTICIPI: Anticipo[] = [
  {
    ddl: '55761', data: '2026-12-29', stato: 'appr. def. non pubbl', tappa: 4,
    favorevoli: 107, contrari: 60, astenuti: 0,
    fonte: { nome: 'Adnkronos', url: 'https://www.adnkronos.com/politica/manovra-oggi-via-libera-definitivo_6ZhVliRH8Dgq8uH15I3qhq' },
  },
];
