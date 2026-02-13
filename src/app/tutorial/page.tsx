import TutorialView from "@/components/tutorial/TutorialView";

export default function TutorialPage() {
    return (
        <div className="container mx-auto max-w-4xl p-4 md:p-8">
            <div className="mb-8 text-center">
                <h1 className="text-4xl font-bold tracking-tight">Stock Trading Tutorial</h1>
                <p className="mt-2 text-lg text-muted-foreground">Your guide to buying and selling stocks with confidence.</p>
            </div>
            <TutorialView />
        </div>
    );
}
