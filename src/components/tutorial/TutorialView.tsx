'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const tutorialContent = [
    {
        title: "Section 1: The Basics of Stocks",
        content: "Stocks, also known as equities, represent ownership in a publicly-traded company. When you buy a stock, you're buying a small piece of that company. The value of your stock will rise and fall based on the company's performance and overall market sentiment."
    },
    {
        title: "Section 2: How to Buy Stocks",
        content: "To buy stocks, you'll need a brokerage account. This is an account you open with a brokerage firm (like Fidelity, Charles Schwab, or Robinhood). Once your account is funded, you can search for a stock using its ticker symbol (e.g., 'AAPL' for Apple) and place a 'buy' order. You'll specify how many shares you want to purchase."
    },
    {
        title: "Section 3: Understanding Order Types",
        content: "There are several types of orders. A 'Market Order' buys or sells the stock at the best available current price. A 'Limit Order' allows you to set a specific price at which you are willing to buy or sell. The order will only execute if the stock's price reaches your limit price."
    },
    {
        title: "Section 4: How to Sell Stocks",
        content: "Selling stocks is similar to buying. You'll place a 'sell' order through your brokerage account. You can sell to take profits if the stock has gone up in value, or to cut your losses if it has gone down. The proceeds from the sale will be credited to your brokerage account."
    },
    {
        title: "Section 5: Risks and Considerations",
        content: "Investing in the stock market always involves risk. Stock prices can be volatile, and you could lose money. It's important to do your research, diversify your investments across different stocks and sectors, and have a long-term investment horizon to ride out market fluctuations."
    }
];

export default function TutorialView() {
    return (
        <Accordion type="single" collapsible className="w-full">
            {tutorialContent.map((item, index) => (
                <AccordionItem value={`item-${index + 1}`} key={index}>
                    <AccordionTrigger className="text-lg">{item.title}</AccordionTrigger>
                    <AccordionContent className="text-base text-muted-foreground leading-relaxed">
                        {item.content}
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
    )
}
