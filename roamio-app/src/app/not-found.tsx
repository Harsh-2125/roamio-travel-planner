import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <Container className="py-24">
      <h1 className="font-display text-4xl font-semibold tracking-tight">This page doesn’t exist</h1>
      <p className="mt-4 max-w-xl text-lg text-monsoon-800">
        The link may be broken or the page may have moved. Head back to the start and try again.
      </p>
      <div className="mt-8">
        <ButtonLink href="/">Back to home</ButtonLink>
      </div>
    </Container>
  );
}
