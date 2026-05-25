const SummaryCard = ({ title, value, tone = "neutral", helper }) => {
  return (
    <article className={`summary-card tone-${tone}`}>
      <p className="summary-label">{title}</p>
      <h3 className="summary-value">{value}</h3>
      {helper ? <p className="summary-helper">{helper}</p> : null}
    </article>
  );
};

export default SummaryCard;
