import { ButtonDropDown, Typography } from "@digicert/dcone-common-ui";
import type { ButtonDropDownMenuProps } from "@digicert/dcone-common-ui";
import logo from "../../assets/digicert-one.svg";
import type { DbQuarter } from "../../lib/supabase/types.ts";
import styles from "../../styles/board.module.scss";

export const ALL_QUARTERS = "all";

interface BoardHeaderProps {
  title: string;
  subtitle: string;
  quarters: DbQuarter[];
  selectedQuarter: string;
  onSelectQuarter: (quarterLabelOrAll: string) => void;
}

export function BoardHeader({
  title,
  subtitle,
  quarters,
  selectedQuarter,
  onSelectQuarter,
}: BoardHeaderProps) {
  const selectedLabel =
    selectedQuarter === ALL_QUARTERS ? "All quarters" : selectedQuarter;

  const items: NonNullable<ButtonDropDownMenuProps["items"]> = [
    ...quarters.map((quarter) => ({
      key: quarter.label,
      label: quarter.label,
      onClick: () => onSelectQuarter(quarter.label),
    })),
    { type: "divider" as const },
    {
      key: ALL_QUARTERS,
      label: "All quarters",
      onClick: () => onSelectQuarter(ALL_QUARTERS),
    },
  ];

  return (
    <>
      <header className={styles.topbar}>
        <img className={styles.logo} src={logo} alt="DigiCert ONE" />
      </header>
      <div className={styles.boardHead}>
        <div className={styles.boardTitleRow}>
          <Typography
            variant="heading"
            headingType="h1"
            weight="medium"
            className={styles.boardTitle}
          >
            {title}
          </Typography>
          <ButtonDropDown
            label={<span>{selectedLabel}</span>}
            ariaLabel={`Quarter: ${selectedLabel}. Change quarter`}
            items={items}
            type="secondary"
            placement="bottomLeft"
            overlayClassName={styles.quarterMenu}
          />
        </div>
        <div className={styles.boardSubtitle}>
          <Typography
            variant="text"
            textType="default"
            textSize="large"
            color="subtext"
          >
            {subtitle}
          </Typography>
        </div>
      </div>
    </>
  );
}
