import { ExampleSchema } from "@shared/example";

export default function Home() {
  const example = ExampleSchema.parse({ name: "John", age: 20 });
  const exampleString = `Parsed schema: (name=${example.name}, age=${example.age})`;

  return (
    <main className="h-[100vh] grid place-items-center dark:bg-zinc-900">
      <div>
        <h1>Hello World</h1>
        <p>{exampleString}</p>
      </div>
    </main>
  );
}
