import { useState } from "react";
import axios from "axios"

function QueryPanel({setResponseData,queryHistory,setQueryHistory,setComparisonData,setEvaluationData, setBenchmarkData}){
    const [query, setQuery]=useState("");
    const [selectedRag, setSelectedRag]=useState("naive");
    const [loading, setLoading]=useState(false);
    const handleQuery=async()=>{
        if (!query) return;
        setLoading(true)
        try{
            const endpoint = selectedRag === "hybrid"

                                ? "http://127.0.0.1:8000/hybrid-query"

                                : selectedRag === "compare"

                                ? "http://127.0.0.1:8000/compare-rags"
                                
                                :selectedRag==="adaptive"
                                
                                ?"http://127.0.0.1:8000/adaptive-query"
                                :selectedRag==="agentic"
                                ?"http://127.0.0.1:8000/agentic-query"
                                :selectedRag==="corrective"
                                ?"http://127.0.0.1:8000/corrective-query"
                                :selectedRag==="self"
                                ?"http://127.0.0.1:8000/self-query"
                                :selectedRag==="fusion"
                                ?"http://127.0.0.1:8000/fusion-query"
                                :selectedRag==="rerank"
                                ?"http://127.0.0.1:8000/rerank-query"
                                :selectedRag==="multihop"
                                ?"http://127.0.0.1:8000/multihop-query"
                                :selectedRag==="graph"
                                ?"http://127.0.0.1:8000/graph-query"
                                :selectedRag==="evaluate"
                                ?"http://127.0.0.1:8000/evaluate-all"
                                :selectedRag==="benchmark"
                                ?"http://127.0.0.1:8000/evaluate-quality-benchmark"

                                :"http://127.0.0.1:8000/query";
            const response = await axios.post(endpoint,
                {
                    query: query
                }
            );
            console.log(response.data)
            if (selectedRag === "compare") {

                setComparisonData(response.data);

            } else if(selectedRag==="evaluate") {
                setEvaluationData(response.data);
            } else if(selectedRag==="benchmark") {
                console.log("Benchmark Data:");
                console.log(response.data);
                setBenchmarkData(response.data);
            }else {

                setResponseData(response.data);

            }
            setQueryHistory((prev)=>[
                query,
                ...prev
            ]);


        }catch(error){
            console.log(error)
        }
        setLoading(false);
    };
    return(
        <div className="bg-white p-6 rounded-xl shadow">

            <h2 className="text-2xl font-bold mb-4">
                Ask Questions
            </h2>
            <select
                value={selectedRag}
                onChange={(e) => setSelectedRag(e.target.value)}
                className="mb-4 p-2 border rounded-lg"
            >

                <option value="naive">
                    Naive RAG
                </option>

                <option value="hybrid">
                    Hybrid RAG
                </option>

                <option value="compare">
                    Compare RAGs
                </option>

                <option value="adaptive">
                    Adaptive RAG
                </option>
                <option value="agentic">
                    Agentic RAG
                </option>
                <option value="corrective">
                    Corrective RAG
                </option>
                <option value="self">
                    Self RAG
                </option>
                <option value="fusion">
                    Fusion RAG
                </option>
                <option value="rerank">
                    Rerank RAG
                </option>
                <option value="multihop">
                    Multi Hop RAG
                </option>
                <option value="graph">
                    Graph RAG
                </option>
                <option value="evaluate">
                    Evaluate All RAGs
                </option>
                <option value="benchmark">
                    Quality Benchmark
                </option>
            </select>
            <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask something about the uploaded document..."
                className="w-full border rounded-lg p-3 mb-4"
                rows={4}
            />

            <button
                onClick={handleQuery}
                disabled={loading}
                className={`px-4 py-2 rounded-lg text-white transition-all duration-300 ${
                        loading
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-green-600 hover:bg-green-700"
                    }`}
            >
                {loading ? "Generating Response..." : "Ask Question"}
            </button>

        </div>
    );
}

export default QueryPanel;