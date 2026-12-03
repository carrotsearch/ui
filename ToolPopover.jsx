import React from "react";

import "./ToolPopover.css";

import classnames from "classnames";

import {
  PopoverNext,
  popoverPositionToNextPlacement,
  Position
} from "@blueprintjs/core";
import { wrapIfNotArray } from "./lang/arrays.js";

// Callers give the side of the popover as a Blueprint position, such as Position.TOP_LEFT.
// PopoverNext takes placements only, so the position is converted here. The focus stays where
// it is when the popover closes, as it did with the legacy Popover.
export const ToolPopover = ({
  children,
  position = Position.BOTTOM_RIGHT,
  placement,
  popoverClassName,
  ...props
}) => {
  const childrenArray = wrapIfNotArray(children);
  return (
    <PopoverNext
      placement={placement ?? popoverPositionToNextPlacement(position)}
      autoFocus={true}
      shouldReturnFocusOnClose={false}
      popoverClassName={classnames("ToolPopover", popoverClassName)}
      content={childrenArray[1]}
      {...props}
    >
      {childrenArray[0]}
    </PopoverNext>
  );
};
