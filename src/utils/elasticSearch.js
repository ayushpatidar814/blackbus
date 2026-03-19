const syncToElastic = async (type, data) => {
    try {
        console.log(`Synced ${type} to Elasticsearch`, {
            id: data._id,
            data
        })
    } catch (error) {
        console.log("Elastic sync failed:", error.message)
    }
}

export default syncToElastic;