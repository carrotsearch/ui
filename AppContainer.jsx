import React, { useEffect, useState, Suspense } from "react";

import "./AppContainer.css";

import classnames from "classnames";

import { observer } from "mobx-react-lite";

import {
  HashRouter,
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
  useMatch
} from "react-router";

import {
  Button,
  PopoverInteractionKind,
  PopoverPosition
} from "@blueprintjs/core";

import { VscError } from "react-icons/vsc";

import { errors } from "./store/errors.js";
import { ThemeSwitch } from "./ThemeSwitch.jsx";
import { ToolPopover } from "./ToolPopover.jsx";
import { Loading } from "./Loading.jsx";

const AppLink = ({ to, title, children, icon }) => {
  const [open, setOpen] = useState(false);
  const match = useMatch({ path: to, end: false });
  return (
    <NavLink onClick={() => setOpen(false)} className="NavLink AppLink" to={to}>
      <NavLinkContent
        icon={icon}
        title={title}
        open={open}
        onTooltipInteraction={visible => setOpen(visible && !match)}
      >
        {children}
      </NavLinkContent>
    </NavLink>
  );
};

const NavExternalLink = ({ href, title, icon, children }) => {
  const [open, setOpen] = useState(false);

  return (
    <a
      className="NavLink"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      <NavLinkContent
        icon={icon}
        title={title}
        open={open}
        onTooltipInteraction={visible => setOpen(visible)}
      >
        {children}
      </NavLinkContent>
    </a>
  );
};

const NavLinkContent = ({
  icon,
  title,
  children,
  open,
  onTooltipInteraction
}) => {
  const handlePopoverInteraction = nextOpenState => {
    onTooltipInteraction(nextOpenState);
  };

  return (
    <ToolPopover
      position={PopoverPosition.RIGHT}
      interactionKind={PopoverInteractionKind.HOVER}
      onInteraction={handlePopoverInteraction}
      hoverOpenDelay={450}
      isOpen={open}
      popoverClassName="NavPopover"
    >
      {React.isValidElement(icon) ? icon : null}
      <div>
        <h3>{title}</h3>
        {children}
      </div>
    </ToolPopover>
  );
};

export const AppContainerInternal = ({
  logo,
  apps,
  extras,
  containerClassName,
  children
}) => {
  const allApps = [apps, extras]
    .reduce((apps, input) => {
      if (input?.props?.children) {
        if (Array.isArray(input.props.children)) {
          input.props.children.forEach(a => apps.push(a));
        } else {
          apps.push(input.props.children);
        }
      }
      return apps;
    }, [])
    .filter(e => !!e.props.component);
  const defaultApp = allApps.find(a => a.props.default) || allApps[0];

  const location = useLocation();
  const className = containerClassName?.(location);

  return (
    <div className={classnames("AppContainer", className)}>
      {children}

      <nav>
        <Link to="/">{logo}</Link>

        {apps}

        <div className="NavExtras">
          {extras}
          <ThemeSwitch />
        </div>
      </nav>

      <main>
        <Routes>
          {allApps.map(app => {
            return (
              <Route
                key={app.props.path}
                path={app.props.path + "/*"}
                element={
                  <Suspense fallback={<Loading isLoading={() => true} />}>
                    {React.createElement(app.props.component)}
                  </Suspense>
                }
              />
            );
          })}
          <Route
            path="*"
            element={<Navigate to={defaultApp.props.path} replace />}
          />
        </Routes>
        <AppError />
      </main>
    </div>
  );
};

export const App = observer(
  ({ path, component, isVisible, icon, title, children }) => {
    const visible = isVisible ? isVisible() : true;
    if (!visible) {
      return null;
    }

    return component ? (
      <AppLink to={path} title={title} icon={icon}>
        {children}
      </AppLink>
    ) : (
      <NavExternalLink href={path} icon={icon} title={title}>
        {children}
      </NavExternalLink>
    );
  }
);

export const AppErrorContent = ({ children }) => {
  if (!children) {
    return null;
  }

  return (
    <div>
      <VscError size="2em" />
      {children}

      <div className="AppErrorButtons">
        <Button onClick={() => errors.dismiss()}>Dismiss</Button>
      </div>
    </div>
  );
};

export const AppError = observer(() => {
  const errorElement = errors.current;

  useEffect(() => {
    const listener = e => {
      if (errors.current && e.keyCode === 27) {
        errors.dismiss();
      }
    };
    window.addEventListener("keyup", listener);

    return () => {
      window.removeEventListener("keyup", listener);
    };
  }, []);

  return (
    <div className={classnames("AppError", { visible: errorElement !== null })}>
      <AppErrorContent>{errorElement}</AppErrorContent>
    </div>
  );
});

export const AppContainer = ({ containerClassName, children }) => {
  const logo = children[0];
  const apps = children[1];
  const extras = children[2];
  const more = children[3];

  return (
    <HashRouter>
      <AppContainerInternal
        containerClassName={containerClassName}
        logo={logo}
        apps={apps}
        extras={extras}
      >
        {more}
      </AppContainerInternal>
    </HashRouter>
  );
};
