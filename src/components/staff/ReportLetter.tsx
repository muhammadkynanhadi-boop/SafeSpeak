import Image from "next/image";
import logo from "../../../public/brand/logo.png";
import { PrintStamp } from "./PrintReport";

type Props = {
  siteName: string;
  title: string;
  confidential: string;
  idLabel: string;
  reportId: string;
  stampTemplate: string;
  fileName: string;
  urgentNote: string | null;
  factsTitle: string;
  facts: [string, string][];
  threadTitle: string;
  threadHint: string;
  notes: { id: string | number; text: string; time: string }[];
  emptyText: string;
  attachmentsTitle: string;
  attachmentUrls: string[];
  /** Contains {n}. */
  attachmentAlt: string;
};

/**
 * The staff report as a formal letter, shown only when printing ("Download PDF").
 * Letterhead, side band, watermark and footer are position: fixed, so the browser repeats
 * them on every page; the table's thead/tfoot keep the text clear of them on every page.
 * Styles: .letter in globals.css (@media print).
 */
export function ReportLetter(p: Props) {
  return (
    <article className="letter hidden print:block">
      <div className="letter-band" aria-hidden="true" />
      <div className="letter-head" aria-hidden="true">
        <Image src={logo} alt="" loading="eager" sizes="240px" className="letter-logo" />
      </div>
      <div className="letter-side" aria-hidden="true">
        {p.siteName}
      </div>
      <Image src={logo} alt="" loading="eager" sizes="600px" className="letter-watermark" aria-hidden="true" />
      <div className="letter-foot">
        {p.siteName} · {p.idLabel}: <span dir="ltr">{p.reportId}</span>
      </div>

      <table className="letter-page">
        <thead>
          <tr>
            <td>
              <div className="letter-space-top" />
            </td>
          </tr>
        </thead>
        <tfoot>
          <tr>
            <td>
              <div className="letter-space-bottom" />
            </td>
          </tr>
        </tfoot>
        <tbody>
          <tr>
            <td className="letter-body">
              <p className="letter-stamp">
                <PrintStamp template={p.stampTemplate} fileName={p.fileName} />
              </p>

              <h1 className="letter-title">{p.title}</h1>
              <p className="letter-subtitle">
                {p.idLabel}: <span dir="ltr">{p.reportId}</span>
              </p>

              <p className="letter-notice">{p.confidential}</p>
              {p.urgentNote && <p className="letter-urgent">{p.urgentNote}</p>}

              <h2 className="letter-heading">{p.factsTitle}</h2>
              <table className="letter-facts">
                <tbody>
                  {p.facts.map(([k, v]) => (
                    <tr key={k}>
                      <th scope="row">{k}</th>
                      <td className="letter-colon">:</td>
                      <td>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <h2 className="letter-heading">{p.threadTitle}</h2>
              <p className="letter-hint">{p.threadHint}</p>
              {p.notes.length === 0 ? (
                <p className="letter-text">{p.emptyText}</p>
              ) : (
                p.notes.map((m) => (
                  <div key={m.id} className="letter-note">
                    <p className="letter-text">{m.text}</p>
                    <p className="letter-time">{m.time}</p>
                  </div>
                ))
              )}

              {p.attachmentUrls.length > 0 && (
                <>
                  <h2 className="letter-heading">{p.attachmentsTitle}</h2>
                  {p.attachmentUrls.map((url, i) => (
                    <figure key={url} className="letter-attachment">
                      {/* Staff-only route; loaded eagerly so it is ready when printing. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={p.attachmentAlt.replace("{n}", String(i + 1))} loading="eager" />
                      <figcaption>{p.attachmentAlt.replace("{n}", String(i + 1))}</figcaption>
                    </figure>
                  ))}
                </>
              )}
            </td>
          </tr>
        </tbody>
      </table>
    </article>
  );
}
