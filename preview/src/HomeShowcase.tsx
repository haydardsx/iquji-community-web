import {
  IqujiBadge,
  IqujiIconButton,
  IqujiSwitch,
} from "@iquji-community/web-component";
import { IqujiDataTable } from "@iquji-community/web-component/data-table";
import { IqujiIcon } from "@iquji-community/web-icons";
import { useState } from "react";
import type { CommunityPackage } from "./catalog";
import { componentGroups } from "./navigation";

import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-component/styles.css";

type HomeShowcaseProps = {
  language: "en" | "zh";

  packages: { id: CommunityPackage; description: string }[];
  examples: {
    id: string;
    name: string;
  }[];
};

function WorkbenchPreview({ language }: Pick<HomeShowcaseProps, "language">) {
  const chinese = language === "zh";
  const [activeOnly, setActiveOnly] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const projects = [
    { name: "Atlas", owner: "Lin", active: true },
    { name: "Northstar", owner: "Jules", active: false },
    { name: "Meridian", owner: "Sam", active: true },
  ];

  return (
    <section
      className="home-workbench"
      aria-label={chinese ? "工作台示例" : "Workbench example"}
    >
      <div className="home-workbench__bar">
        <IqujiIcon decorative name="layout-dashboard" size={15} />
        {chinese ? "项目工作台" : "Project workbench"}
        <IqujiBadge tone="success">{chinese ? "已同步" : "Synced"}</IqujiBadge>
      </div>
      <div className="home-workbench__body">
        <div className="home-workbench__toolbar">
          <strong>{chinese ? "项目" : "Projects"}</strong>
          <IqujiIconButton
            compact
            aria-expanded={showDetails}
            label={chinese ? "表格说明" : "About this table"}
            icon={<IqujiIcon decorative name="circle-info" size={16} />}
            onClick={() => setShowDetails((shown) => !shown)}
          />
        </div>
        {showDetails && (
          <p>
            {chinese
              ? "此表格使用 IqujiDataTable，状态由调用方管理。"
              : "This table uses IqujiDataTable with caller-owned state."}
          </p>
        )}
        <IqujiSwitch
          checked={activeOnly}
          onChange={(event) => setActiveOnly(event.currentTarget.checked)}
          label={chinese ? "只看进行中" : "Active only"}
        />
        <IqujiDataTable
          className="home-workbench__table"
          label={chinese ? "示例项目" : "Sample projects"}
          data={
            activeOnly ? projects.filter((project) => project.active) : projects
          }
          columns={[
            { accessorKey: "name", header: chinese ? "名称" : "Name" },
            { accessorKey: "owner", header: chinese ? "负责人" : "Owner" },
            {
              accessorKey: "active",
              header: chinese ? "状态" : "Status",
              cell: ({ row }) =>
                row.original.active ? (
                  <IqujiBadge tone="neutral">
                    {chinese ? "进行中" : "In progress"}
                  </IqujiBadge>
                ) : (
                  <IqujiBadge tone="success">
                    {chinese ? "已完成" : "Complete"}
                  </IqujiBadge>
                ),
            },
          ]}
        />
      </div>
    </section>
  );
}

const packageIcons = {
  component: "boxes",
  editor: "pencil",
  i18n: "languages",
  icons: "sparkles",
  motion: "play",
  network: "network",
  query: "refresh",
  terminal: "terminal",
  theme: "sun",
  appearance: "sparkles",
} as const;

export default function HomeShowcase({
  language,
  examples,
  packages,
}: HomeShowcaseProps) {
  const chinese = language === "zh";
  const base = chinese ? "/zh/" : "/";
  const [query, setQuery] = useState("");
  return (
    <main className="community-home" id="main-content">
      <section className="community-home__hero">
        <div className="community-home__intro">
          <h1>
            Iquji Community <span>Web</span>
          </h1>
          <p>
            {chinese
              ? "用于构建表单、数据表格、编辑器和桌面工作台的 React 组件与 TypeScript 工具。"
              : "React components and TypeScript utilities for forms, data tables, editors, and desktop workbenches."}
          </p>
          <div className="community-home__actions">
            <a
              className="community-home__button community-home__button--primary"
              href="#components"
            >
              {chinese ? "浏览组件" : "Browse components"}
              <IqujiIcon decorative name="arrow-down" size={15} />
            </a>
            <a className="community-home__button" href={`${base}start`}>
              {chinese ? "快速开始" : "Get started"}
              <IqujiIcon decorative name="arrow-right" size={15} />
            </a>
          </div>
        </div>
        <div className="home-demo">
          <WorkbenchPreview language={language} />
          <a href={`${base}review-full`}>
            {chinese ? "打开文档审阅工作台" : "Open the document workbench"}
            <IqujiIcon decorative name="arrow-right" size={16} />
          </a>
        </div>
      </section>
      <nav
        className="home-guides"
        aria-label={chinese ? "开发指南" : "Developer guides"}
      >
        <a href={`${base}consumer`}>
          {chinese ? "使用组件设计页面" : "Designing pages"}
        </a>
        <a href={`${base}patterns`}>{chinese ? "页面示例" : "Page examples"}</a>
        <a href={`${base}example-theme-preferences`}>
          {chinese ? "主题与显示密度" : "Theme and density"}
        </a>
      </nav>
      <section className="community-home__section" aria-labelledby="packages">
        <h2 id="packages">{chinese ? "软件包" : "Packages"}</h2>
        <div className="community-home__packages">
          {packages.map(({ id, description }) => (
            <a
              className="community-home__package"
              href={`${base}${id}`}
              key={id}
            >
              <span className="community-home__package-icon">
                <IqujiIcon decorative name={packageIcons[id]} size={18} />
              </span>
              <div>
                <strong>
                  web-{id === "appearance" ? "theme-appearance" : id}
                </strong>
                <p>{description}</p>
              </div>
              <IqujiIcon
                className="community-home__link-icon"
                decorative
                name="arrow-right"
                size={16}
              />
            </a>
          ))}
        </div>
      </section>

      <section className="community-home__section" aria-labelledby="components">
        <h2 id="components">{chinese ? "组件目录" : "Component catalog"}</h2>
        <input
          type="search"
          value={query}
          aria-label={chinese ? "筛选组件" : "Filter components"}
          placeholder={chinese ? "筛选组件" : "Filter components"}
          onChange={(e) => setQuery(e.currentTarget.value)}
        />
        <div className="community-home__groups">
          {componentGroups.map(([label, ids]) => {
            const items = ids
              .map((id) => examples.find((ex) => ex.id === id))
              .filter(
                (item) =>
                  item &&
                  `${item.id} ${item.name}`
                    .toLowerCase()
                    .includes(query.toLowerCase()),
              );
            return (
              items.length > 0 && (
                <section key={label[1]} className="community-home__group">
                  <h3>{label[chinese ? 0 : 1]}</h3>
                  <ul>
                    {items.map(
                      (item) =>
                        item && (
                          <li key={item.id}>
                            <a href={`${base}example-${item.id}`}>
                              {item.name}
                            </a>
                          </li>
                        ),
                    )}
                  </ul>
                </section>
              )
            );
          })}
        </div>
        <p className="home-empty">
          {chinese
            ? "没有匹配的组件。试试顶部的全站搜索。"
            : "No matches. Try searching all docs above."}
        </p>
      </section>
    </main>
  );
}
