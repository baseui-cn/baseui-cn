import type { ComponentType } from "react"

import ActivityLogPreview from "./activity-log"
import AiInsightCardPreview from "./ai-insight-card"
import BillingSettingsPreview from "./billing-settings"
import ImportWizardPreview from "./import-wizard"
import KpiDashboardPreview from "./kpi-dashboard"
import ListDetailPreview from "./list-detail"
import PipelineBoardPreview from "./pipeline-board"
import RecordDetailPreview from "./record-detail"
import RecordFormPreview from "./record-form"
import ResourceTablePreview from "./resource-table"
import SettingsPagesPreview from "./settings-pages"

export const saasBlockPreviewMap: Record<string, ComponentType> = {
  "activity-log-demo": ActivityLogPreview,
  "ai-insight-card-demo": AiInsightCardPreview,
  "billing-settings-demo": BillingSettingsPreview,
  "import-wizard-demo": ImportWizardPreview,
  "kpi-dashboard-demo": KpiDashboardPreview,
  "list-detail-demo": ListDetailPreview,
  "pipeline-board-demo": PipelineBoardPreview,
  "record-detail-demo": RecordDetailPreview,
  "record-form-demo": RecordFormPreview,
  "resource-table-demo": ResourceTablePreview,
  "settings-pages-demo": SettingsPagesPreview,
}
