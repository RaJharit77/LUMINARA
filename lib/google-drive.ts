/**
 * Intégration Google Drive (Google Picker API) pour choisir une photo de
 * profil hébergée dans le Drive de l'utilisateur et la convertir en URL
 * directe affichable dans l'éditeur et le PDF.
 */
declare global {
    interface Window {
        gapi: {
            load: (api: string, callback: () => void) => void;
            auth2: {
                getAuthInstance: () => GapiAuthInstance | null;
                init: (opts: {
                    client_id: string;
                    scope: string;
                }) => Promise<GapiAuthInstance>;
            };
        };
        google: {
            picker: {
                PickerBuilder: new () => PickerBuilder;
                DocsView: new () => DocsView;
                DocsViewMode: { LIST: string; GRID: string };
                Action: { PICKED: string; CANCEL: string };
            };
        };
    }

    interface GapiAuthInstance {
        isSignedIn: { get: () => boolean };
        signIn: () => Promise<unknown>;
        currentUser: {
            get: () => {
                getAuthResponse: () => { access_token: string };
            };
        };
    }

    interface DocsView {
        setIncludeFolders: (v: boolean) => DocsView;
        setSelectFolderEnabled: (v: boolean) => DocsView;
        setMimeTypes: (v: string) => DocsView;
        setMode: (v: string) => DocsView;
    }

    interface PickerBuilder {
        addView: (v: unknown) => PickerBuilder;
        setOAuthToken: (t: string) => PickerBuilder;
        setDeveloperKey: (k: string) => PickerBuilder;
        setCallback: (cb: (data: PickerResponse) => void) => PickerBuilder;
        build: () => { setVisible: (v: boolean) => void };
    }

    interface PickerResponse {
        action: string;
        docs?: Array<{ id: string; name: string }>;
    }
}

const GAPI_SRC = "https://apis.google.com/js/api.js";
let gapiPromise: Promise<void> | null = null;

function loadGapi(): Promise<void> {
    if (typeof window === "undefined") {
        return Promise.reject(new Error("Google Drive nécessite un navigateur"));
    }
    if (gapiPromise) return gapiPromise;

    gapiPromise = new Promise((resolve, reject) => {
        if (window.gapi) return resolve();
        const s = document.createElement("script");
        s.src = GAPI_SRC;
        s.async = true;
        s.defer = true;
        s.onload = () => resolve();
        s.onerror = () =>
            reject(new Error("Impossible de charger l'API Google"));
        document.head.appendChild(s);
    });

    return gapiPromise;
}

/** Charge `gapi.auth2` + `gapi.picker` et retourne un access_token */
async function getAccessToken(clientId: string): Promise<string> {
    await loadGapi();

    return new Promise<string>((resolve, reject) => {
        window.gapi.load("auth2", () => {
            // Initialise auth2 puis récupère un token frais
            const initPromise = window.gapi.auth2.getAuthInstance()
                ? Promise.resolve(window.gapi.auth2.getAuthInstance()!)
                : window.gapi.auth2.init({
                    client_id: clientId,
                    scope: "https://www.googleapis.com/auth/drive.readonly",
                });

            initPromise
                .then(async (auth) => {
                    if (!auth.isSignedIn.get()) {
                        await auth.signIn();
                    }
                    const token = auth.currentUser
                        .get()
                        .getAuthResponse().access_token;
                    if (!token) throw new Error("Token Google invalide");
                    resolve(token);
                })
                .catch(reject);
        });
    });
}

/**
 * Ouvre le picker Google Drive et retourne l'URL directe de l'image.
 * Format retourné : `https://lh3.googleusercontent.com/d/FILE_ID`
 * (CORS-friendly, compatible `<img>` et `next/image unoptimized`.)
 */
export async function openGoogleDrivePicker(): Promise<string | null> {
    const apiKey = process.env.GOOGLE_API_KEY;
    const clientId = process.env.GOOGLE_CLIENT_ID;

    if (!apiKey || !clientId) {
        throw new Error(
            "Configuration Google manquante : NEXT_PUBLIC_GOOGLE_API_KEY et NEXT_PUBLIC_GOOGLE_CLIENT_ID requis."
        );
    }

    const accessToken = await getAccessToken(clientId);
    await loadGapi();

    return new Promise<string | null>((resolve, reject) => {
        window.gapi.load("picker", () => {
            try {
                const view = new window.google.picker.DocsView()
                    .setIncludeFolders(false)
                    .setSelectFolderEnabled(false)
                    .setMimeTypes("image/png,image/jpeg,image/webp,image/gif")
                    .setMode(window.google.picker.DocsViewMode.LIST);

                const picker = new window.google.picker.PickerBuilder()
                    .addView(view)
                    .setOAuthToken(accessToken)
                    .setDeveloperKey(apiKey)
                    .setCallback((data: PickerResponse) => {
                        if (data.action === window.google.picker.Action.PICKED) {
                            const id = data.docs?.[0]?.id;
                            resolve(id ? `https://lh3.googleusercontent.com/d/${id}` : null);
                        } else if (data.action === window.google.picker.Action.CANCEL) {
                            resolve(null);
                        }
                    })
                    .build();

                picker.setVisible(true);
            } catch (err) {
                reject(
                    err instanceof Error
                        ? err
                        : new Error("Erreur Google Picker inconnue")
                );
            }
        });
    });
}

/** Convertit une URL Drive « classique » en URL directe */
export function convertGoogleDriveUrl(url: string): string | null {
    const trimmed = url.trim();
    if (!trimmed) return null;

    const m1 = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (m1) return `https://lh3.googleusercontent.com/d/${m1[1]}`;

    const m2 = trimmed.match(
        /drive\.google\.com\/(?:open|uc)\?(?:[^&]*&)*id=([a-zA-Z0-9_-]+)/
    );
    if (m2) return `https://lh3.googleusercontent.com/d/${m2[1]}`;

    if (/^https:\/\/lh3\.googleusercontent\.com\/d\/[a-zA-Z0-9_-]+/.test(trimmed)) {
        return trimmed;
    }

    return null;
}