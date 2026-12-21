// Historique de démonstration : des conversations inventées, écrites dans le même
// format XML que MSN Messenger 7.x. Elles passent par le même chemin que de vrais
// fichiers (File → parseMsnLog), donc tout ce que l'app sait faire (changements de
// pseudo, codes Plus!, émoticônes, sessions, recherche) se voit dans la démo.

type Side = 0 | 1;

// [qui parle (0 = moi, 1 = l'autre), texte, secondes depuis le début de la session]
type Line = [Side, string, number];

interface DemoSession {
    date: string; // AAAA-MM-JJ
    time: string; // HH:MM:SS
    nicks: [string, string]; // pseudos de moi et de l'autre pendant cette session
    lines: Line[];
}

interface DemoContact {
    file: string;
    sessions: DemoSession[];
}

const ME = "Jon";

const escapeXml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const pad = (value: number) => String(value).padStart(2, "0");

const stamp = (date: string, time: string, offset: number) => {
    const [h, m, s] = time.split(":").map(Number);
    const total = h * 3600 + m * 60 + s + offset;
    return { date, time: `${pad(Math.floor(total / 3600) % 24)}:${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}` };
};

const user = (nick: string) => `<User FriendlyName="${escapeXml(nick)}"/>`;

const toXml = (contact: DemoContact): string => {
    let events = "";
    contact.sessions.forEach((session, index) => {
        const sessionId = index + 1;
        const attrs = (offset: number) => {
            const { date, time } = stamp(session.date, session.time, offset);
            return `Date="${date}" Time="${time}" DateTime="${date}T${time}.000-05:00" SessionID="${sessionId}"`;
        };
        const [mine, theirs] = session.nicks;

        events += `<Join ${attrs(0)}>${user(theirs)}</Join>`;
        for (const [side, text, offset] of session.lines) {
            const [from, to] = side === 0 ? [mine, theirs] : [theirs, mine];
            events += `<Message ${attrs(offset)}><From>${user(from)}</From><To>${user(to)}</To><Text Style="font-family:Segoe UI; color:#000000;">${escapeXml(text)}</Text></Message>`;
        }
        const last = session.lines[session.lines.length - 1]?.[2] ?? 0;
        events += `<Leave ${attrs(last + 40)}>${user(theirs)}</Leave>`;
    });
    return `<?xml version="1.0"?><Log FirstSessionID="1" LastSessionID="${contact.sessions.length}">${events}</Log>`;
};

const CONTACTS: DemoContact[] = [
    {
        file: "marie-eve_demo.xml",
        sessions: [
            {
                date: "2005-09-14", time: "20:12:03", nicks: [ME, "Marie-Ève"],
                lines: [
                    [1, "salut! t'es là?", 4],
                    [0, "oui oui, je viens de rentrer de l'école :)", 19],
                    [1, "moi aussi, quelle journée... le prof de math nous a donné 3 chapitres", 41],
                    [0, "NON! pour quand?", 55],
                    [1, "vendredi lol", 63],
                    [0, "on est fait (6)", 70],
                    [1, "haha. t'as vu le nouveau MSN? y'a des winks maintenant", 96],
                    [0, "ouais mais mon ordi est trop lent, ça lag", 118],
                ],
            },
            {
                date: "2005-11-02", time: "19:48:30", nicks: [ME, "·$4Marie-Ève·$0 ♥ Simon"],
                lines: [
                    [0, "hey, c'est quoi ton nouveau pseudo?? ;)", 3],
                    [1, "chut!! :$ personne le sait encore", 12],
                    [0, "ok ok, je dis rien. depuis quand?", 20],
                    [1, "dimanche. on est allés au cinéma pis il m'a pris la main (L)", 38],
                    [0, "AWWW", 44],
                    [1, "arrête...", 52],
                ],
            },
            {
                date: "2006-02-18", time: "21:03:11", nicks: [ME, "Marie-Ève (pas là, laissez un message)"],
                lines: [
                    [0, "t'es toujours pas là? lol", 5],
                    [1, "si si, j'écris mon travail d'histoire. 8 pages!", 62],
                    [0, "copie sur Wikipédia, personne va le savoir", 80],
                    [1, "le prof va le savoir :P", 91],
                    [0, "t'as raison. bonne chance :D", 104],
                ],
            },
            {
                date: "2006-06-23", time: "22:31:47", nicks: ["Jon [vacances!!]", "·$12Marie-Ève·$0 ☼ été 2006 ☼"],
                lines: [
                    [1, "c'est la Saint-Jean demain, tu viens au feu?", 6],
                    [0, "oui! on se rejoint à 8h chez Simon?", 22],
                    [1, "parfait. apporte des guimauves", 31],
                    [0, "(Y) je m'en occupe", 40],
                    [1, "bye! à demain 8)", 49],
                ],
            },
        ],
    },
    {
        file: "xX_Max_Xx_demo.xml",
        sessions: [
            {
                date: "2005-10-08", time: "16:20:15", nicks: [ME, "xX_Max_Xx"],
                lines: [
                    [1, "yo, t'as fini le niveau 7?", 5],
                    [0, "pas encore, le boss est impossible", 21],
                    [1, "faut tirer sur ses jambes pas sur sa tête, y'est invincible là", 44],
                    [0, "WTF j'ai perdu 2 heures pour rien", 58],
                    [1, "hahaha noob :P", 63],
                    [0, "ta gueule (6)", 70],
                ],
            },
            {
                date: "2006-01-27", time: "20:05:09", nicks: [ME, "Max ·#le roi du frag·#"],
                lines: [
                    [1, "change ton pseudo toi aussi, c'est tendance", 8],
                    [0, "j'ai pas d'idée", 24],
                    [1, "mets ton nom pis une phrase qui veut rien dire", 36],
                    [0, "ok :D", 41],
                    [1, "on joue ce soir? y'a une LAN chez Kevin", 58],
                    [0, "il a des chips?", 71],
                    [1, "toujours (K)", 76],
                ],
            },
            {
                date: "2006-09-30", time: "18:44:52", nicks: ["Jon - cégep dans 1 semaine", "~*~ Max ~*~ ça roule"],
                lines: [
                    [1, "t'es prêt pour le cégep?", 7],
                    [0, "non pas du tout. j'ai rien acheté", 30],
                    [1, "moi non plus lol. on a le temps", 44],
                    [0, "on a une semaine", 52],
                    [1, "exactement, le temps :P", 60],
                ],
            },
        ],
    },
    {
        file: "tante-lise_demo.xml",
        sessions: [
            {
                date: "2006-03-12", time: "14:02:00", nicks: [ME, "Lise Tremblay"],
                lines: [
                    [1, "Bonjour Jonathan, est-ce que tu me vois?", 20],
                    [0, "Oui ma tante, je te vois. Tu m'écris bien :)", 41],
                    [1, "Ah bon! C'est ta mère qui m'a installé le programme", 73],
                    [0, "Super. Ça marche très bien", 90],
                    [1, "Comment je fais pour envoyer un baiser?", 128],
                    [0, "Tu tapes (X) pis ça fait un cœur", 150],
                    [1, "(X) (X) (X)", 171],
                    [0, "hahaha parfait ma tante", 182],
                ],
            },
            {
                date: "2006-12-24", time: "10:15:44", nicks: [ME, "Lise ❄ Joyeux Noël ❄"],
                lines: [
                    [1, "Joyeux Noël mon grand!", 12],
                    [0, "Joyeux Noël ma tante! Tu viens à Noël chez maman ce soir?", 33],
                    [1, "Oui, j'apporte la tourtière", 52],
                    [0, "(L) la meilleure", 61],
                    [1, "Et toi, tu apportes quoi?", 80],
                    [0, "moi? moi-même. :P", 95],
                    [1, "Jonathan!!", 104],
                ],
            },
        ],
    },
    {
        file: "kevin_demo.xml",
        sessions: [
            {
                date: "2005-12-03", time: "21:30:22", nicks: [ME, "Kevin"],
                lines: [
                    [1, "t'as vu le gars qui a gagné à Star Académie?", 9],
                    [0, "je regarde pas ça lol", 26],
                    [1, "tout le monde regarde ça", 33],
                    [0, "pas moi. j'étais sur le PC toute la soirée", 47],
                    [1, "sur quoi? :P", 52],
                    [0, "...", 60],
                    [1, "haha je savais", 65],
                ],
            },
            {
                date: "2007-02-14", time: "19:00:05", nicks: [ME, "·$5Kev·$0 [en ligne pour une fois]"],
                lines: [
                    [1, "joyeuse Saint-Valentin!", 5],
                    [0, "toi aussi mon Kev (K)", 18],
                    [1, "arrête, c'est weird", 27],
                    [0, "pis ta blonde?", 38],
                    [1, "elle est en retard, comme d'habitude", 52],
                    [0, "|-) pauvre toi", 66],
                ],
            },
        ],
    },
];

const FILE_TIME = Date.UTC(2007, 5, 1);

// Les fichiers de démonstration, prêts à passer à addLogFiles
export const createDemoFiles = (): File[] => CONTACTS.map((contact) => new File([toXml(contact)], contact.file, { type: "text/xml", lastModified: FILE_TIME }));
