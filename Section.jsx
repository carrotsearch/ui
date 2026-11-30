import React from "react";

import { observer } from "mobx-react-lite";
import classnames from "classnames";

import { displayNoneIf } from "./Optional.jsx";
import { SectionDivider } from "./SectionDivider";

import "./Section.css";

export const Section = observer(
  ({ label, children, className, style, folded, onHeaderClick }) => {
    const isFolded = folded ? folded() : false;
    return (
      <section className={classnames("Section", className)} style={style}>
        <SectionDivider
          label={label}
          folded={isFolded}
          onHeaderClick={onHeaderClick}
        />
        <div style={displayNoneIf(isFolded)}>{children}</div>
      </section>
    );
  }
);
