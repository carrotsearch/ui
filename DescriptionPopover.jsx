import React, { useEffect, useState } from "react";
import { PopoverNext } from "@blueprintjs/core";

export const DescriptionPopover = ({ description, children }) => {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const listener = e => {
      if (e.keyCode === 27) {
        setOpen(false);
      }
    };
    document.body.addEventListener("keydown", listener);
    return () => {
      document.body.removeEventListener("keydown", listener);
    };
  }, []);
  return (
    <PopoverNext
      content={<Description description={description} />}
      placement="right-end"
      canEscapeKeyClose={true}
      shouldReturnFocusOnClose={false}
      isOpen={open}
      onInteraction={setOpen}
    >
      {children}
    </PopoverNext>
  );
};

export const SettingDescriptionInline = ({ description }) => {
  return (
    <div className="SettingDescriptionInline">
      <Description description={description} />
    </div>
  );
};

const Description = ({ description }) => {
  return typeof description === "string" ? (
    <div
      className="SettingDescription"
      dangerouslySetInnerHTML={{ __html: description }}
    />
  ) : (
    <div className="SettingDescription">
      {Array.isArray(description) ? description.join(" ") : description}
    </div>
  );
};
