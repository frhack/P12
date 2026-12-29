[![P12 — Case da 160 mm con tre inclinazioni](assets/p12.jpg)](https://frhack.github.io/P12/)

# P12

[Esplora il case](https://frhack.github.io/P12/) · [English](README.md) · [Parliamone su GitHub](https://github.com/frhack/P12/issues)

P12 è un case da scrivania per una scheda Pico-ITX. I due angoli posteriori del cubo diventano il suo supporto. A 0° restano in sede. Per ottenere 15° si sposta il cuneo piccolo sotto il frontale. Per i 30° si capovolge il cubo e si aggancia il cuneo grande al retro. Tutta l’elettronica rimane sullo stesso telaio.

| [Segnale · 0°](https://frhack.github.io/P12/?screen=off) | [Aurora · 15°](https://frhack.github.io/P12/?color=aurora&angle=15) | [Laguna · 30°](https://frhack.github.io/P12/?color=laguna&angle=30) |
| --- | --- | --- |
| ![Segnale](assets/segnale-0.webp) | ![Aurora](assets/aurora-15.webp) | ![Laguna](assets/laguna-30.webp) |

## Il movimento dei cunei

[Apri il modello 3D](https://frhack.github.io/P12/?view=3d) e trascina il cubo per ruotarlo. Seleziona un’altra inclinazione per vedere il percorso dei cunei. Puoi mettere in pausa il movimento e scorrere la sequenza. Le animazioni illustrano la disposizione dei pezzi. I fermi meccanici sono ancora in studio.

Il [termostato simulato](https://frhack.github.io/P12/?view=3d&screen=thermostat) riprende i colori della scocca e dei cunei. Tocca − o + sul display oppure usa Pagina giù e Pagina su per regolare la temperatura di mezzo grado alla volta.

[![P12 a 15° sulla scrivania](assets/room-15.webp)](https://frhack.github.io/P12/?room=15#rooms)

Confronta le nove finiture su [mensola](https://frhack.github.io/P12/#rooms), [scrivania](https://frhack.github.io/P12/?color=aurora&room=15#rooms) e [tavolino](https://frhack.github.io/P12/?color=laguna&room=30#rooms). Il colore scelto resta lo stesso nella pagina e nel modello 3D.

## Dentro il cubo

[![Esploso del P12](assets/exploded.webp)](https://frhack.github.io/P12/#inside)

| Elemento | Quote di progetto e componenti previsti |
| --- | --- |
| Scocca | 160 × 160 × 160 mm con i cunei in sede |
| Scheda | Pico-ITX da 100 × 72 mm su telaio aperto con base da 118 × 124 mm |
| Piattaforma di riferimento | Intel Core Serie 3 (Wildcat Lake) · [congatec conga-PC300](https://www.congatec.com/en/products/pico-itx/conga-pc300/) con Intel Core 5 320. Montaggio e raffreddamento da verificare nel P12. |
| Frontale | Touch quadrato da 7,6″, area attiva di 135,36 mm per lato e predisposizione per fotocamera |
| Audio | Due microfoni distanti 104 mm e altoparlante da 38 mm con condotto frontale |
| Raffreddamento | Dissipatore ad alette, ventola da 60 mm e due gruppi di cinque feritoie passanti |
| Alimentazione | Alimentatore esterno e modulo posteriore USB-C PD |

**Concept di design.** Le immagini sono render del modello CAD. La disposizione dei componenti è indicativa. Restano da verificare su un prototipo fisico gli innesti dei cunei, i cablaggi, la stabilità al tocco, le temperature e l’acustica.

Hai una scheda in mente? [Apri una discussione tecnica](https://github.com/frhack/P12/issues/new) con ingombri, posizione dei connettori e requisiti di raffreddamento. Sono particolarmente utili i disegni che mostrano lo spazio necessario per le curve dei cavi.

## Il repository

Qui trovi il sito di presentazione in italiano e inglese, i render e il codice del sito. Il visualizzatore usa superfici esterne semplificate, accessibili dal browser. I file CAD e di fabbricazione restano privati. Per l’anteprima locale basta eseguire `python3 -m http.server 8000` dalla cartella principale. GitHub Pages pubblica le modifiche a `main`.

Il progetto e la presentazione sono condivisi per raccogliere osservazioni. I diritti sui materiali originali restano riservati. [Space Grotesk](assets/space-grotesk-LICENSE.txt) e [IBM Plex Mono](assets/ibm-plex-mono-LICENSE.txt) conservano le rispettive licenze SIL Open Font.

Il visualizzatore include [Three.js e OrbitControls](assets/three-LICENSE.txt). Per le scene sono state usate texture CC0 di Poly Haven di Jenelle van Heerden, colormass e Rico Cilliers. Il dettaglio di violino è un’illustrazione generata con IA, ispirata a uno Stradivari.
