export function getRiskColor(level) {
    switch (level) {
        case "low":
            return "#16a34a";
        case "medium":
            return "#d97706";
        case "high":
            return "#dc2626";
        default:
            return "#64748b";
    }
}

export function getRiskLabel(riskAnalysis) {
    if (!riskAnalysis || riskAnalysis.status === "not_assessed") {
        return "Not Assessed";
    }

    if (riskAnalysis.status === "failed") {
        return "Analysis Failed";
    }

    if (riskAnalysis.status !== "completed") {
        return "Not Assessed";
    }

    return `${riskAnalysis.level?.toUpperCase()} RISK`;
}

export function formatDate(date) {
    if (!date) return "Date not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Date not specified";
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "UTC"
    });
}

export function getDateTypeLabel(type) {
    const labels = {
        payment_deadline: "Payment Deadline",
        renewal: "Renewal",
        expiry: "Expiry",
        notice_deadline: "Notice Deadline",
        compliance: "Compliance",
        other: "Other"
    };

    return labels[type] || "Important Date";
}

export function getDateTypeColor(type) {
    switch (type) {
        case "payment_deadline":
            return "#2563eb";
        case "renewal":
            return "#7c3aed";
        case "expiry":
            return "#dc2626";
        case "notice_deadline":
            return "#d97706";
        case "compliance":
            return "#0891b2";
        default:
            return "#64748b";
    }
}

export function riskTone(level) {
    if (level === "low" || level === "medium" || level === "high") {
        return level;
    }
    return "unknown";
}
