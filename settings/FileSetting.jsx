import React, { useCallback, useState } from "react";

import "./FileSetting.css";

import { filesize } from "filesize";
import classnames from "classnames";

import { observer } from "mobx-react-lite";
import { useDropzone } from "react-dropzone";
import { Button } from "@blueprintjs/core";
import { Setting } from "./Setting.jsx";

export const FileSetting = observer(({ setting, get, set, search }) => {
  const { label, description } = setting;
  const [currentFile, setCurrentFile] = useState(null);

  const onDrop = useCallback(
    acceptedFiles => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        setCurrentFile(file);
        set(setting, file);
      }
    },
    [set, setting]
  );
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false
  });

  const fileInfo = currentFile ? (
    <div className="FileSettingFileInfo">
      <span>{currentFile.name}</span>
      <span>{filesize(currentFile.size)}</span>
      <span>{currentFile.type}</span>
    </div>
  ) : null;

  return (
    <Setting
      className="FileSetting"
      label={label}
      description={description}
      search={search}
      labelSearchTarget={setting.labelSearchTarget}
    >
      <div {...getRootProps()}>
        <input {...getInputProps()} />
        <div
          className={classnames("FileSettingDropZone", {
            FileSettingDropZoneActive: isDragActive
          })}
        >
          {fileInfo}
          <div>
            <Button size="small">Browse</Button> or drag 'n' drop your file
            here.
          </div>
        </div>
      </div>
    </Setting>
  );
});
