import ChintuAurMastipur from './ChintuAurMastipur';

export default function MuniyaAurKalu(props) {
    return (
        <ChintuAurMastipur
            {...props}
            pageTitle="Muniya aur Kalu"
            pageTagline="Muniya aur Kalu story library"
            emptyTitle="No Muniya aur Kalu videos found yet"
            emptyText="Videos will appear here when their title mentions Muniya or Kalu, or when a matching YouTube playlist is available."
            source="muniya"
        />
    );
}
