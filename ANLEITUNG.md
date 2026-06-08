# Hochzeitsseite Ilona & Alex – Einrichtungsanleitung (Firebase)

## 1. Firebase-Projekt einrichten

1. Gehe zu https://console.firebase.google.com und melde dich mit deinem Google-Konto an
2. Klicke auf **"Projekt hinzufügen"** → Name z.B. `hochzeit-ilona-alex` → Erstellen
3. Im Projekt-Dashboard auf **"Web"** klicken (`</>` Symbol) → App registrieren → die Konfigurationsdaten kopieren

## 2. Firestore-Datenbank aktivieren

1. Im linken Menü: **Build → Firestore Database**
2. **"Datenbank erstellen"** klicken
3. Modus: **"Im Testmodus starten"** (für die Hochzeit ausreichend, gilt 30 Tage)
4. Standort wählen: z.B. `europe-west3` (Frankfurt)

## 3. Firebase Storage aktivieren

1. Im linken Menü: **Build → Storage**
2. **"Loslegen"** klicken → **Testmodus** → Standort bestätigen

## 4. Umgebungsvariablen setzen

Erstelle im Projektordner eine Datei `.env.local` (Kopie von `.env.local.example`):

```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

Die Werte findest du in der Firebase-Konsole unter **Projekteinstellungen → Deine Apps**.

## 5. Lokal testen

```bash
npm install
npm run dev
```

Browser: http://localhost:3000

## 6. Auf Vercel deployen

1. GitHub-Repository erstellen und den Ordner pushen
2. https://vercel.com → New Project → Repo auswählen
3. Unter **Environment Variables** alle 6 Firebase-Werte eintragen
4. Deploy → du bekommst eine URL (z.B. `hochzeit-ilona-alex.vercel.app`)

## 7. QR-Code erstellen

Mit der Vercel-URL auf https://qr.io oder https://www.qrcode-generator.de einen QR-Code erstellen, ausdrucken und auf die Tische legen!

## Fotos & Daten ansehen (als Admin)

- **Fotos:** Firebase-Konsole → Storage → `hochzeit-fotos/`
- **Gastdaten:** Firebase-Konsole → Firestore Database → Kollektion `gaeste`

## Kostenloses Kontingent (Firebase Spark Plan)

| Dienst | Frei enthalten |
|---|---|
| Firestore Speicher | 1 GB |
| Firestore Schreibvorgänge | 20.000 / Tag |
| Storage Speicher | 5 GB |
| Storage Download | 1 GB / Tag |
