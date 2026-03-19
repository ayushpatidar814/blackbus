import { AuditLog } from "../models/auditLogModel.js";

const getAuditLogs = async (req, res) => {
    try {
        const logs = await AuditLog.find().sort({ createdAt: -1}).populate("userId", "name email role")

        if(!logs.length){
            return res.json({success: false, data: {logs: []}, message: "No audit logs found"})
        }

        res.json({success: true, data: {count:logs.length, logs}, message: "Logs fetched"})

    } catch (error) {
        console.log(error)
        res.json({success: false, message: error.message})
    }
}

export { getAuditLogs };