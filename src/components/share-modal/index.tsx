import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Link, Linkedin, Twitter } from "lucide-react";
import { useDashboardData } from "@/hooks";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Text,
} from "@stellar-ui-kit/web";

const SITE_URL = "https://think-cards.com";
const MIN_STREAK_TO_MENTION = 3;
const X_LIMIT = 280;
const X_URL_LENGTH = 23;

const xLength = (text: string) =>
  [...text].reduce(
    (n, ch) => n + ((ch.codePointAt(0) ?? 0) > 0x10ff ? 2 : 1),
    0,
  );

type ShareModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  milestone?: number | null;
};

const openWindow = (url: string) =>
  window.open(url, "_blank", "noopener,noreferrer");

export const ShareModal = ({
  open,
  onOpenChange,
  milestone,
}: ShareModalProps) => {
  const { t } = useTranslation();
  const { data } = useDashboardData();

  const streak = data?.streak ?? 0;

  const shareMain = t("shareTextMain");
  const shareText = `${shareMain} ${t("shareTextExtra")}`;
  const xText =
    xLength(shareText) + X_URL_LENGTH + 1 <= X_LIMIT ? shareText : shareMain;

  const linkedInText =
    streak >= MIN_STREAK_TO_MENTION
      ? `${t("shareStreakPrefix", { count: streak })}\n\n${shareText}`
      : shareText;

  const copy = (text: string, message: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success(message))
      .catch(console.error);
  };

  const handleX = () => {
    const params = new URLSearchParams({ text: xText, url: SITE_URL });
    openWindow(`https://x.com/intent/post?${params}`);
  };

  const handleLinkedIn = () => {
    copy(`${linkedInText}\n\n${SITE_URL}`, t("shareLinkedInCopied"));
    const params = new URLSearchParams({ url: SITE_URL });
    openWindow(`https://www.linkedin.com/sharing/share-offsite/?${params}`);
  };

  const title = milestone
    ? t("shareMilestoneTitle", { count: milestone })
    : t("shareTitle");

  const description = milestone
    ? t("shareMilestoneDesc", { count: milestone })
    : t("shareDesc");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleLinkedIn}
              className="gap-2"
            >
              <Linkedin className="size-4" />
              LinkedIn
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleX}
              className="gap-2"
            >
              <Twitter className="size-4" />X
            </Button>
          </div>

          <Text as="p" className="text-xs text-muted">
            {t("shareLinkedInHint")}
          </Text>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => copy(SITE_URL, t("shareLinkCopied"))}
            className="gap-2 self-center text-muted"
          >
            <Link className="size-4" />
            {t("shareCopyLink")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
