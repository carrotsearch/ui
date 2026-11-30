import React from "react";

import { observer } from "mobx-react-lite";

import { InputGroup, TextArea } from "@blueprintjs/core";
import { Setting } from "./Setting.jsx";

export const StringSetting = observer(({ setting, get, set, search }) => {
  const { label, description, multiLine = false } = setting;

  return (
    <Setting
      className="StringSetting"
      label={label}
      description={description}
      search={search}
      labelSearchTarget={setting.labelSearchTarget}
    >
      {multiLine ? (
        <TextArea
          style={{ width: "100%", minHeight: "8rem" }}
          value={get(setting)}
          onChange={e => set(setting, e.target.value)}
        />
      ) : (
        <InputGroup
          value={get(setting)}
          onChange={e => set(setting, e.target.value)}
        />
      )}
    </Setting>
  );
});
