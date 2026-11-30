import { Board } from "@/components/board";
import { signals } from "@/lib/content";

export default function Home() {
  return <Board data={signals} />;
}
