import FiveYearPlan from "./FiveYearPlan";
import "./App.css"

function App() {
    const blocks = [
        {
            id: "cim",
            title: "CIM",
            startYear: 2026,
            startSeason: "FALL",
            duration: 3,
            preferredRow: 5,

            headerBg: "#07a1d1",
            headerColor: "#ffffff",
            headerFontFamily: "Roboto",
            headerFontSize: 60,
        },
        {
            id: "law-school",
            title: "LAW SCHOOL",
            startYear: 2028,
            startSeason: "FALL",
            duration: 11,
            preferredRow: 3,

            headerBg: "#070c72",
            headerColor: "#f8f7f3",
            headerFontFamily: "altivo",
            headerFontSize: 65,
        },
        {
            id: "cpa",
            title: "CPA",
            startYear: 2026,
            startSeason: "SUMMER",
            duration: 4,
            preferredRow: 4,

            headerBg: "#008b94",
            headerColor: "#ffffff",
            headerFontFamily: "utopia-std",
            headerFontSize: 65,
            headerPaddingTop: ".15em"
        },
    ];

    return (
        <div style={{ padding: 24, paddingBottom: 0 }}>
            <FiveYearPlan
                startAge={24}
                startYear={2026}
                blocks={blocks}
            />
        </div>
    );
}

export default App;