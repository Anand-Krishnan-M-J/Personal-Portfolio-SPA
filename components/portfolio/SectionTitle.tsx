import styles from "./PortfolioHome.module.scss";

export default function SectionTitle({
  id,
  text,
}: {
  id: string;
  text: string;
}) {
  const split = text.lastIndexOf(" ") + 1;
  return (
    <h2 className={styles.sectionTitle} id={id}>
      {text.slice(0, split)}
      <em>{text.slice(split)}</em>
    </h2>
  );
}
