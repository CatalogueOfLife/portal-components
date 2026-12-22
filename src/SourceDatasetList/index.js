import React from "react";
import client, { setAuth } from "../api/client";
import { Table, Alert, Row, Col, Tooltip, Checkbox } from "antd";
import config from "../config";
import { get, isArray, merge } from "lodash-es";
import ErrorMsg from "../components/ErrorMsg";
import DatasetlogoWithFallback from "../components/DatasetlogoWithFallback";
import MetricsPresentation from "../SourceDataset/MetricsPresentation";
import PresentationItem from "../components/PresentationItem";
import MergedDataBadge from "../components/MergedDataBadge";
import XrGutter from "../components/XrGutter";
import { RouterContext, buildRouter, LinkTo } from "../router";
const baseFilters = (record) => {
  const f = record.key
    ? { SECTOR_DATASET_KEY: record.key }
    : { SECTOR_PUBLISHER_KEY: record.id };
  if (isArray(record.sectorModes)) f.sectorMode = record.sectorModes;
  return f;
};
const getLivingSpecies = (record, rank) =>
  get(record, `metrics.taxaByRankCount.${rank || "species"}`) || 0;
const getExtinctSpecies = (record) =>
  get(record, "metrics.extinctTaxaByRankCount.species") || 0;
const getSearchParam = (dataset) =>
  dataset.key
    ? `SECTOR_DATASET_KEY=${dataset.key}`
    : `SECTOR_PUBLISHER_KEY=${dataset.id}`;

const getColumns = (
  datasetKey,
  auth,
  hasPublishers
) =>
  [
    {
      title: "Title",

      dataIndex: ["alias"],
      key: "title",
      ellipsis: true,
      // An ellipsis cell clips overflow, which cut off all but the edge of the
      // merged badge XrGutter places left of the title. Widen the left padding by
      // the badge (14px) and its margin (4px) so the badge sits inside the cell,
      // and pad the header alike so "Title" stays aligned with the titles.
      onCell: () => ({ style: { paddingLeft: 26 } }),
      onHeaderCell: () => ({ style: { paddingLeft: 26 } }),
      render: (text, record) => {
        return (
          <>
            {record.id ? (
              <XrGutter merged>
                {"Publisher: "}{" "}
                <a
                  href={`https://www.checklistbank.org/dataset/${datasetKey}/publisher/${record.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  dangerouslySetInnerHTML={{ __html: text }}
                />{" "}
              </XrGutter>
            ) : (
              <>
                <XrGutter merged={!!record?.merged}>
                  <LinkTo to="source" args={record.key}>
                    {record.alias || record.title}
                  </LinkTo>
                </XrGutter>
               {!!record?.taxonomicScope && <br/>}
              </>
            )}
            {!!record?.taxonomicScope && record?.taxonomicScope/* (
              <div style={{ width: "90%", wordBreak: "break-all" }}>
                {record.taxonomicScope.length > 200
                  ? record.taxonomicScope.substring(0, 200) + "..."
                  : record.taxonomicScope}
              </div>
            ) */}
          </>
        );
      },
      width: "30%",
      sorter: (a, b) =>
        a.alias && b.alias ? a.alias.localeCompare(b.alias) : 0,
      // defaultSortOrder: 'ascend'
    },
    {
      title: "Datasets",
      dataIndex: ["metrics", "datasetCount"],
      key: "datasets",
      render: (text, record) =>
        get(record, "metrics.datasetCount", 1).toLocaleString("en-GB"),
    },
    /*  {
    title: "Version",
    dataIndex: ["version"],
    key: "version"
  }, */
/*     {
      title: "",
      dataIndex: ["logo"],
      key: "logo",
      render: (text, record) => (
        <DatasetlogoWithFallback
          auth={auth}
          datasetKey={datasetKey}
          datasetKey={record.key}
          style={{ maxHeight: "32px" }}
          size="SMALL"
        />
      ),
    }, */
    /* {
    title: "Taxonomic scope",
    dataIndex: ["taxonomicScope"],
    key: "taxonomicScope",
    ellipsis: true,

  }, */
   {
      title: (
        <Tooltip
          placement="topLeft"
          title={"Count of all accepted families including extinct species"}
          getPopupContainer={() => document.getElementById("familyCount")}
        >
          <span id="familyCount">Families</span>
        </Tooltip>
      ),
      dataIndex: ["metrics", "taxaByRankCount", "family"],
      key: "species",
      render: (text, record) => (
        <LinkTo
          to="search"
          args={{
            ...baseFilters(record),
            rank: "family",
            status: ["accepted", "provisionally accepted"],
          }}
        >
          {getLivingSpecies(record, "family").toLocaleString("en-GB")}
        </LinkTo>
      ),
      sorter: (a, b) => getLivingSpecies(a,"family") - getLivingSpecies(b,"family"),
    },
       {
      title: (
        <Tooltip
          placement="topLeft"
          title={"Count of all accepted genera including extinct species"}
          getPopupContainer={() => document.getElementById("genusCount")}
        >
          <span id="genusCount">Genera</span>
        </Tooltip>
      ),
      dataIndex: ["metrics", "taxaByRankCount", "genus"],
      key: "species",
      render: (text, record) => (
        <LinkTo
          to="search"
          args={{
            ...baseFilters(record),
            rank: "genus",
            status: ["accepted", "provisionally accepted"],
          }}
        >
          {getLivingSpecies(record, "genus").toLocaleString("en-GB")}
        </LinkTo>
      ),
      sorter: (a, b) => getLivingSpecies(a,"genus") - getLivingSpecies(b,"genus"),
    },
    {
      title: (
        <Tooltip
          placement="topLeft"
          title={"Count of all accepted species including extinct species"}
          getPopupContainer={() => document.getElementById("speciesCount")}
        >
          <span id="speciesCount">Species</span>
        </Tooltip>
      ),
      dataIndex: ["metrics", "taxaByRankCount", "species"],
      key: "species",
      render: (text, record) => (
        <LinkTo
          to="search"
          args={{
            ...baseFilters(record),
            rank: "species",
            status: ["accepted", "provisionally accepted"],
          }}
        >
          {getLivingSpecies(record).toLocaleString("en-GB")}
        </LinkTo>
      ),
      sorter: (a, b) => getLivingSpecies(a) - getLivingSpecies(b),
    },

  ].filter((clm) => (!hasPublishers ? clm.key !== "datasets" : true));

class SourceDatasetListPage extends React.Component {
  constructor(props) {
    super(props);
    setAuth(this.props.auth);
    this.state = {
      data: [],
      rank: null,
      hasPublishers: false,
      loading: false,
      showMerged: true,
    };
  }

  componentDidMount = () => {
    this.getData();
    this.getRank();
  };

  /* 
  getDataOLD = () => {
    this.setState({ loading: true });
    const { datasetKey } = this.props;
   
    client(`${config.dataApi}dataset/${datasetKey}/source`)
    .then((res) => {
          return Promise.all(
            res.data.map((r) => 
                client(
                    `${config.dataApi}dataset/${datasetKey}/source/${r.key}/metrics`
                  ).then((res) => ({...r, metrics: res.data}))
              
            )
          );
        
      })
      .then(data => {

        this.setState({
          loading: false,
          data: data,
          err: null
        });
      })
      .catch(err => {
        this.setState({ loading: false, error: err, data: [] });
      });
  }; */

  getData = () => {
    this.setState({ loading: true });
    const { datasetKey } = this.props;
    Promise.all([
      client(
        /* `${config.dataApi}dataset?limit=1000&contributesTo=${datasetKey}&sortBy=alias` */
        // `${config.dataApi}dataset/${datasetKey}/source?inclPublisherSources=false`
        `${config.dataApi}dataset/${datasetKey}/source?splitMerge=true`
      ),
      client(`${config.dataApi}dataset/${datasetKey}/sector/publisher?limit=1000`),
    ])
      .then(([res, publisherRes]) => {
        let columns = {};
        const datasetData = res.data || [];
        const publisherData = get(publisherRes, "data.result", []);
        if (publisherData.length > 0) {
          this.setState({ hasPublishers: true });
        }
        return Promise.all([
          ...publisherData.map((r) => {
            return this.getPublisherMetrics(datasetKey, r.id).then(
              (metrics) => {
                // columns = merge(columns, metrics);
                return {
                  ...r,
                  metrics: metrics,
                };
              }
            );
          }),
          ...datasetData.map((r) => {
            return this.getMetrics(datasetKey, r).then((metrics) => {
              columns = merge(columns, metrics);
              return {
                ...r,
                metrics: metrics,
              };
            });
          }),
        ]);
      })
      .then((data) => {
        this.setState({
          loading: false,
          data: data
            .filter((p) => !p?.id || (!!p?.id && p?.metrics?.sectorCount > 0))
            .sort((a, b) => {
              if (!!a.id && !b.id) {
                return a;
              } else if (!!b.id && !a.id) {
                return b;
              } else if (a.alias && b.alias) {
                return a.alias.localeCompare(b.alias) === 0
                  ? a.merged === true
                    ? 1
                    : -1
                  : a.alias.localeCompare(b.alias);
              } else {
                return 0;
              }
            }),
          err: null,
        });
      })
      .catch((err) => {
        this.setState({ loading: false, error: err, data: [] });
      });
  };

  getMetrics = (datasetKey, source) => {
    return client(
      `${config.dataApi}dataset/${datasetKey}/source/${source?.key}/metrics?merged=${source?.merged}`
    ).then((res) => res.data);
  };
  getPublisherMetrics = (datasetKey, publisherId) => {
    return client(
      `${config.dataApi}dataset/${datasetKey}/sector/publisher/${publisherId}/metrics`
    ).then((res) => res.data);
  };

  getRank = () => {
    client(`${config.dataApi}vocab/rank`).then((res) =>
      this.setState({ rank: res.data.map((r) => r.name) })
    );
  };

  render() {
    const { data, loading, rank, hasPublishers, error } = this.state;
    const { datasetKey } = this.props;

    return (
      <div
        className="catalogue-of-life"
        style={{
          background: "#fff",
          padding: 24,
          minHeight: 280,
          margin: "16px 0",
        }}
      >
        <Row>
          {error && (
            <Alert
              style={{ marginBottom: "10px" }}
              message={<ErrorMsg error={error} />}
              type="error"
            />
          )}
        </Row>

        <Row>
          <Col span={12} style={{ marginBottom: "8px" }}>
            Include merged sources <MergedDataBadge />{" "}
            <Checkbox
              checked={this.state.showMerged}
              onChange={({ target: { checked } }) =>
                this.setState({
                  showMerged: checked,
                })
              }
            />
          </Col>
          <Col span={12} style={{ textAlign: "right", marginBottom: "8px" }}>
            {/* {`Source datasets: ${data
              .filter((d) => {
                if (!this.state.showMerged && d?.merged) {
                  return false;
                }
                if (!d?.metrics?.publisherKey) {
                  return true;
                } else {
                  return !(
                    d?.metrics?.datasetCount === 0 ||
                    d?.metrics?.usagesCount === 0
                  );
                }
              })
              .length.toLocaleString("en-GB")}`} */}
              {`Source datasets: ${data.reduce((acc, d) => {
                if (!this.state.showMerged && (d?.merged || !!d?.id)) {
                  return acc;
                }
                if (!d?.metrics?.publisherKey) {
                  return acc + 1;
                }
                if (d?.metrics?.publisherKey) {
                  return acc + d?.metrics?.datasetCount;
                }
              },0).toLocaleString("en-GB")}`}
          </Col>
        </Row>
        {!error && (
          <Table
            size="small"
            columns={getColumns(datasetKey, this.props.auth, hasPublishers)}
            dataSource={data.filter((d) => {
              if (!this.state.showMerged && (d?.merged || !!d?.id)) {
                return false;
              }
              
              if (!d?.metrics?.publisherKey) {
                return true;
              } else {
                return !(
                  d?.metrics?.datasetCount === 0 ||
                  d?.metrics?.usagesCount === 0
                );
              }
            })}
            loading={loading}
            rowKey={(record) => `${record.key || record.id}-${record.merged}`}
            showSorterTooltip={false}
            pagination={false}
            expandedRowRender={(dataset) => (
              <div style={{ marginLeft: "40px" }}>
                
                <Row>
                  <Col flex="auto" style={{paddingLeft: "8px"}}><h3>{dataset?.title}</h3></Col>
                  <Col>
                    <DatasetlogoWithFallback
                      auth={this.props.auth}
                      datasetKey={datasetKey}
                      sourceDatasetKey={dataset.key}
                      style={{ maxHeight: "64px" }}
                      size="MEDIUM"
                    />
                  </Col>
                </Row>
                <MetricsPresentation
                  metrics={dataset.metrics}
                  dataset={dataset}
                  rank={rank}
                />
                <div style={{ marginTop: "12px" }}>
                  {dataset?.version && (
                    <PresentationItem md={8} label={`Dataset version`}>
                      {dataset.version}
                    </PresentationItem>
                  )}

                  {dataset?.taxonomicScope && (
                    <PresentationItem md={8} label={`Taxonomic scope`}>
                      {dataset.taxonomicScope}
                    </PresentationItem>
                  )}
                </div>

                {dataset.citation && (
                  <div style={{ marginTop: "12px" }}>
                    <PresentationItem md={24} label={`Citation`}>
                      <div
                        dangerouslySetInnerHTML={{ __html: dataset.citation }}
                      ></div>
                    </PresentationItem>
                  </div>
                )}
              </div>
            )}
          />
        )}
      </div>
    );
  }
}

export default function SourceDatasetList({
  datasetKey,
  auth,
  ...routerProps
}) {
  return (
    <RouterContext.Provider value={buildRouter(routerProps)}>
      <SourceDatasetListPage datasetKey={datasetKey} auth={auth} />
    </RouterContext.Provider>
  );
}
