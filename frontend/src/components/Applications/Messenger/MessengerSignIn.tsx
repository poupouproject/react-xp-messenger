import { useEffect, useRef, useState } from "react";
import { createDemoFiles } from "../../../data/msnDemo";
import { t } from "../../../utils/msnStrings";
import { BuddyFigure, PassportIcon } from "../../Msn/MsnIcons";
import styles from "./MessengerSignIn.module.scss";
import type { ChangeEvent } from "react";

interface MessengerSignInProps {
    // Files being read: null on the sign-in form, else progress of the "connection"
    progress: { done: number; total: number } | null;
    onSignIn: (files: File[]) => void;
    onCancel: () => void;
}

const XML_FILE = /\.xml$/i;

// What a box shows once something is picked: folder name or file name, and the count
const describe = (files: File[], folder: boolean) => {
    if (!files.length) return "";
    if (folder) return `${files[0].webkitRelativePath.split("/")[0]} (${t.fileCount(files.length)})`;
    return files.length === 1 ? files[0].name : t.fileCount(files.length);
};

// The signed-out window of MSN Messenger 7.5, with the address and password
// boxes replaced by the two ways of picking a history: a folder or .xml files.
const MessengerSignIn = ({ progress, onSignIn, onCancel }: MessengerSignInProps) => {
    const folderRef = useRef<HTMLInputElement | null>(null);
    const filesRef = useRef<HTMLInputElement | null>(null);
    const [folderFiles, setFolderFiles] = useState<File[]>([]);
    const [xmlFiles, setXmlFiles] = useState<File[]>([]);
    const [checks, setChecks] = useState({ remember: false, history: false, auto: false });

    useEffect(() => {
        // Not part of the React/TS input typings
        folderRef.current?.setAttribute("webkitdirectory", "");
    }, [progress]);

    const onPick = (set: (files: File[]) => void) => (event: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files ?? []).filter((file) => XML_FILE.test(file.name));
        if (files.length) set(files);
        event.target.value = "";
    };

    const signIn = () => {
        const files = [...folderFiles, ...xmlFiles];
        if (files.length) onSignIn(files);
        else folderRef.current?.click();
    };

    const toggle = (key: keyof typeof checks) => () => setChecks((value) => ({ ...value, [key]: !value[key] }));

    return (
        <div className={styles.signIn}>
            <header className={styles.brand}>
                <span className={styles.expand} />
                <img src="/icon__msn--large.png" width={20} height={20} alt="" />
                <strong>{t.appName}</strong>
            </header>
            <div className={styles.watermark}><BuddyFigure tone="plum" faded /><BuddyFigure tone="apricot" faded /></div>

            <div className={styles.logoFrame}><BuddyFigure tone="plum" /></div>

            <form className={styles.column} onSubmit={(event) => { event.preventDefault(); signIn(); }}>
                <fieldset disabled={!!progress}>
                    <input ref={folderRef} type="file" multiple hidden onChange={onPick(setFolderFiles)} />
                    <input ref={filesRef} type="file" accept=".xml,text/xml" multiple hidden onChange={onPick(setXmlFiles)} />

                    <label htmlFor="msn-folder"><u>D</u>ossier d'historique :</label>
                    <div className={styles.combo}>
                        <button id="msn-folder" type="button" className={styles.box} onClick={() => folderRef.current?.click()} title={t.folderHint}>{describe(folderFiles, true)}</button>
                        <button type="button" className={styles.comboButton} onClick={() => folderRef.current?.click()} aria-label={t.openFolder}><span /></button>
                    </div>

                    <label htmlFor="msn-files"><u>F</u>ichiers .xml :</label>
                    <button id="msn-files" type="button" className={`${styles.box} ${styles.field}`} onClick={() => filesRef.current?.click()} title={t.openFiles}>{describe(xmlFiles, false)}</button>

                    <p className={styles.status}>Sta<u>t</u>ut :&nbsp;&nbsp;{t.online}<span className={styles.dropArrow} /></p>

                    {!progress && (
                        <>
                            <label className={styles.check}><input type="checkbox" checked={checks.remember} onChange={toggle("remember")} /><span>Se souvenir de <u>m</u>oi</span></label>
                            <label className={styles.check}><input type="checkbox" checked={checks.history} onChange={toggle("history")} /><span><u>M</u>émoriser mon historique</span></label>
                            <label className={styles.check}><input type="checkbox" checked={checks.auto} onChange={toggle("auto")} /><span>Me co<u>n</u>necter automatiquement</span></label>
                        </>
                    )}
                </fieldset>

                {progress ? (
                    <>
                        <div className={styles.connecting} role="status" title={t.signInProgress(progress.done, progress.total)}>
                            {t.signingIn}
                            <div className={styles.carousel}>
                                <span><BuddyFigure tone="plum" /></span>
                                <span><BuddyFigure tone="apricot" /></span>
                            </div>
                        </div>
                        <button key="cancel" type="button" className={styles.signInButton} onClick={onCancel}>{t.cancel}</button>
                    </>
                ) : (
                    <button key="submit" type="submit" className={styles.signInButton}><u>C</u>onnexion</button>
                )}
            </form>

            <div className={styles.links}>
                <button type="button" className={styles.demoLink} disabled={!!progress} onClick={() => onSignIn(createDemoFiles())} title={t.demoHint}>{t.demo}</button>
                <span title={t.unavailable}>Vous avez oublié votre mot de passe ?</span>
                <span className={styles.linkRow}>
                    <span title={t.unavailable}>État du service</span>
                    <span title={t.unavailable}>Obtenir un nouveau compte</span>
                </span>
            </div>

            <footer className={styles.passport}><PassportIcon /> Microsoft Passport Network</footer>
        </div>
    );
};

export default MessengerSignIn;
