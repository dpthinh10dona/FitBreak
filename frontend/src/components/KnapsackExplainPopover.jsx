import { useLanguage } from '../useLanguage.js';
import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import '../style/explainableAi.css';

const KnapsackExplainPopover = ({ reason }) => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  if (!reason) return null;

  return (
    <span
      className="knapsack-explain-anchor"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="knapsack-explain-btn"
        aria-label={t("Giải thích lựa chọn bài tập", "Explain exercise selection")}
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
      >
        <HelpCircle size={13} />
      </button>

      {open && (
        <div className="knapsack-explain-popover" role="tooltip">
          <span className="knapsack-explain-badge">
            {t("Quyết định bởi thuật toán 0/1 Knapsack", "Selected by the 0/1 knapsack algorithm")}
          </span>
          <div>{t(reason)}</div>
        </div>
      )}
    </span>
  );
};

export default KnapsackExplainPopover;
