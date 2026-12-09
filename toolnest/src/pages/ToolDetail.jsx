import { Link, useParams } from 'react-router-dom';
import { getToolBySlug } from '../data/tools';
import ToolPageShell from '../components/ToolPageShell';

// PDF Suite
import {
  CompressPdfTool,
  CropPdfTool,
  DocumentConvertOcrTool,
  JpgToPdfTool,
  MarkdownOrHtmlToPdfTool,
  MergePdfTool,
  PageNumbersPdfTool,
  PdfToJpgTool,
  ProtectUnlockPdfTool,
  RotateReorderPdfTool,
  SignPdfTool,
  SplitExtractPdfTool,
  WatermarkPdfTool,
} from '../tools/pdf/PdfToolsSuite';

// Image & Removal Suite
import {
  BackgroundSuiteTool,
  CollageMemeWatermarkBorderTool,
  ColorPaletteGeneratorTool,
  ColorPickerImageTool,
  CompressImageTool,
  ImageConverterTool,
  ObjectRemoverTool,
  PassportPhotoMakerTool,
  RemoveExifTool,
  ResizeImageTool,
  ScreenshotBeautifierTool,
  SvgAndUpscaleTool,
} from '../tools/image/ImageToolsSuite';

// Media / Audio / Video / GIF Suite
import {
  AnimatedGifMakerTool,
  AudioProcessingTool,
  SpeechToTextTool,
  TextToSpeechTool,
  VideoStudioTool,
} from '../tools/media/MediaToolsSuite';

// File & Archive Suite
import {
  CreateZipTool,
  FileHashVerifierTool,
  FileTypeDetectorTool,
  ZipExtractorTool,
} from '../tools/file/FileToolsSuite';

// Developer, Text & Editor Suite
import {
  Base64Tool,
  BoxShadowDesignerTool,
  CaseConverterTool,
  CssGradientStudioTool,
  DiffCheckerTool,
  FormatterSuiteTool,
  JsonStudioTool,
  JwtDebuggerTool,
  MarkdownRichEditorTool,
  RegexTesterTool,
  UrlEncodeDecodeTool,
  WordCounterTool,
} from '../tools/text/TextDevToolsSuite';

// Blockchain & Crypto Suite
import {
  Base58Tool,
  CryptoUnitTools,
  EvmCalldataAbiTool,
  KeccakAndHashTool,
  SpecializedCryptoTool,
} from '../tools/crypto/CryptoToolsSuite';

// Creator Tools Suite
import {
  HashtagGeneratorTool,
  QrCodeGeneratorTool,
  SubtitleTools,
  TeleprompterStudioTool,
  YoutubeThumbnailMakerTool,
  YoutubeTitleCheckerTool,
} from '../tools/creator/CreatorToolsSuite';

// Calculators & Business Suite
import {
  BusinessToolsSuite,
  CurrencyConverterTool,
  EmiLoanCalculatorTool,
  FinanceAndMathCalculatorsTool,
  HealthCalculatorsTool,
  TimeZoneConverterTool,
} from '../tools/calculators/CalculatorToolsSuite';

function renderToolWorkspace(slug) {
  switch (slug) {
    // PDF Tools (19)
    case 'compress-pdf':
      return <CompressPdfTool />;
    case 'merge-pdf':
      return <MergePdfTool />;
    case 'split-pdf':
      return <SplitExtractPdfTool mode="split" />;
    case 'extract-pages':
      return <SplitExtractPdfTool mode="extract" />;
    case 'rotate-pdf':
      return <RotateReorderPdfTool mode="rotate" />;
    case 'reorder-pdf':
      return <RotateReorderPdfTool mode="reorder" />;
    case 'pdf-to-jpg':
      return <PdfToJpgTool />;
    case 'jpg-to-pdf':
      return <JpgToPdfTool />;
    case 'sign-pdf':
      return <SignPdfTool />;
    case 'watermark-pdf':
      return <WatermarkPdfTool />;
    case 'number-pages':
      return <PageNumbersPdfTool />;
    case 'markdown-to-pdf':
      return <MarkdownOrHtmlToPdfTool mode="markdown" />;
    case 'html-to-pdf':
      return <MarkdownOrHtmlToPdfTool mode="html" />;
    case 'protect-pdf':
      return <ProtectUnlockPdfTool mode="protect" />;
    case 'unlock-pdf':
      return <ProtectUnlockPdfTool mode="unlock" />;
    case 'crop-pdf':
      return <CropPdfTool />;
    case 'pdf-to-word':
      return <DocumentConvertOcrTool mode="pdf-to-word" />;
    case 'word-to-pdf':
      return <DocumentConvertOcrTool mode="word-to-pdf" />;
    case 'ocr-pdf':
      return <DocumentConvertOcrTool mode="ocr" />;

    // Image Tools (16)
    case 'image-resizer':
    case 'responsive-asset-resizer':
      return <ResizeImageTool />;
    case 'image-converter':
      return <ImageConverterTool />;
    case 'compress-image':
      return <CompressImageTool defaultFormat="image/jpeg" slug="compress-image" />;
    case 'webp-compressor':
      return <CompressImageTool defaultFormat="image/webp" slug="webp-compressor" />;
    case 'screenshot-beautifier':
      return <ScreenshotBeautifierTool />;
    case 'pick-colors-image':
      return <ColorPickerImageTool />;
    case 'color-palette-generator':
      return <ColorPaletteGeneratorTool />;
    case 'image-upscaler':
      return <SvgAndUpscaleTool mode="upscaler" />;
    case 'photo-collage-maker':
      return <CollageMemeWatermarkBorderTool mode="collage" />;
    case 'meme-generator':
      return <CollageMemeWatermarkBorderTool mode="meme" />;
    case 'bulk-watermark-photos':
      return <CollageMemeWatermarkBorderTool mode="watermark" />;
    case 'border-round-corners':
      return <CollageMemeWatermarkBorderTool mode="border" />;
    case 'passport-photo-maker':
      return <PassportPhotoMakerTool />;
    case 'svg-optimizer':
      return <SvgAndUpscaleTool mode="svg-optimizer" />;
    case 'svg-to-canvas':
      return <SvgAndUpscaleTool mode="svg-to-canvas" />;

    // Removal Tools (5)
    case 'background-remover':
      return <BackgroundSuiteTool mode="remove-bg" />;
    case 'blur-background':
      return <BackgroundSuiteTool mode="blur-bg" />;
    case 'change-background-color':
      return <BackgroundSuiteTool mode="change-bg" />;
    case 'object-remover':
      return <ObjectRemoverTool />;
    case 'remove-exif':
      return <RemoveExifTool />;

    // Audio & Video (11)
    case 'mp4-to-mp3':
      return <AudioProcessingTool mode="mp4-to-mp3" />;
    case 'audio-converter':
      return <AudioProcessingTool mode="audio-converter" />;
    case 'voice-isolator':
      return <AudioProcessingTool mode="voice-isolator" />;
    case 'text-to-speech':
      return <TextToSpeechTool />;
    case 'audio-video-to-text':
      return <SpeechToTextTool />;
    case 'extract-video-frames':
      return <VideoStudioTool mode="extract-frames" />;
    case 'video-compressor':
      return <VideoStudioTool mode="compress" />;
    case 'video-converter':
      return <VideoStudioTool mode="convert" />;
    case 'video-to-gif':
      return <AnimatedGifMakerTool mode="video-to-gif" />;
    case 'gif-maker-images':
      return <AnimatedGifMakerTool mode="gif-maker" />;
    case 'gif-compressor':
      return <AnimatedGifMakerTool mode="gif-compressor" />;

    // File Tools (5)
    case 'zip-extractor':
      return <ZipExtractorTool slug="zip-extractor" />;
    case 'archive-opener':
      return <ZipExtractorTool slug="archive-opener" />;
    case 'create-zip':
      return <CreateZipTool />;
    case 'file-hash-verifier':
      return <FileHashVerifierTool />;
    case 'file-type-detector':
      return <FileTypeDetectorTool />;

    // Blockchain & Crypto (21)
    case 'solana-base58':
      return <Base58Tool mode="solana" />;
    case 'base58-base64-hex':
      return <Base58Tool mode="multi" />;
    case 'keccak256-hash':
    case 'hash-generator':
    case 'function-selector-generator':
      return <KeccakAndHashTool slug={slug} />;
    case 'evm-calldata-decoder':
      return <EvmCalldataAbiTool mode="calldata" />;
    case 'abi-encoder-decoder':
      return <EvmCalldataAbiTool mode="abi" />;
    case 'eth-gwei-wei-converter':
    case 'gas-fee-converter':
    case 'token-decimals-converter':
    case 'sol-lamports-converter':
    case 'bitcoin-unit-converter':
    case 'pps-unit-converter':
      return <CryptoUnitTools slug={slug} />;
    case 'eth-checksum-address':
    case 'crypto-address-validator':
    case 'bip39-mnemonic':
    case 'hex-decimal-binary':
    case 'unix-timestamp-converter':
    case 'solana-pda-calculator':
    case 'spl-token-inspector':
    case 'crypto-sig-verifier':
      return <SpecializedCryptoTool slug={slug} />;

    // Calculators (13)
    case 'emi-calculator':
      return <EmiLoanCalculatorTool />;
    case 'timezone-converter':
      return <TimeZoneConverterTool />;
    case 'currency-converter':
      return <CurrencyConverterTool />;
    case 'bmi-calculator':
    case 'calorie-calculator':
      return <HealthCalculatorsTool slug={slug} />;
    case 'salary-to-hourly':
    case 'age-calculator':
    case 'profit-margin-calculator':
    case 'date-difference-calculator':
    case 'percentage-calculator':
    case 'gst-vat-calculator':
    case 'discount-calculator':
    case 'compound-interest-calculator':
      return <FinanceAndMathCalculatorsTool slug={slug} />;

    // Creator Tools (7)
    case 'hashtag-generator':
      return <HashtagGeneratorTool />;
    case 'youtube-title-checker':
      return <YoutubeTitleCheckerTool />;
    case 'youtube-thumbnail-maker':
      return <YoutubeThumbnailMakerTool />;
    case 'subtitle-editor':
    case 'subtitle-timing-shifter':
    case 'srt-to-text':
      return <SubtitleTools slug={slug} />;
    case 'teleprompter-studio':
      return <TeleprompterStudioTool />;

    // Developer & Text (15) + Editors (4)
    case 'qr-code-generator':
      return <QrCodeGeneratorTool />;
    case 'word-counter':
      return <WordCounterTool />;
    case 'base64-encode-decode':
      return <Base64Tool />;
    case 'case-converter':
      return <CaseConverterTool />;
    case 'url-encode-decode':
      return <UrlEncodeDecodeTool />;
    case 'json-formatter':
    case 'json-editor-pro':
      return <JsonStudioTool />;
    case 'jwt-debugger':
      return <JwtDebuggerTool />;
    case 'regex-tester':
      return <RegexTesterTool />;
    case 'diff-checker':
      return <DiffCheckerTool />;
    case 'css-gradient-studio':
      return <CssGradientStudioTool />;
    case 'box-shadow-designer':
      return <BoxShadowDesignerTool />;
    case 'markdown-editor':
      return <MarkdownRichEditorTool mode="markdown" />;
    case 'rich-html-editor':
      return <MarkdownRichEditorTool mode="rich" />;
    case 'csv-to-json':
    case 'ai-prompt-formatter':
    case 'uuid-generator':
    case 'sql-formatter':
    case 'code-beautifier':
      return <FormatterSuiteTool slug={slug} />;

    // Business Tools (7)
    case 'invoice-generator':
    case 'startup-roi-estimator':
    case 'fast-nda-maker':
    case 'break-even-calculator':
    case 'quote-proposal-builder':
    case 'hourly-billing-tracker':
    case 'saas-metrics-calculator':
      return <BusinessToolsSuite slug={slug} />;

    default:
      return null;
  }
}

export default function ToolDetail() {
  const { slug } = useParams();
  const tool = getToolBySlug(slug);

  if (!tool) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-extrabold text-3xl text-gray-900 dark:text-white">Tool Not Found</h1>
        <p className="text-sm text-gray-500">We couldn&apos;t find a utility matching &ldquo;{slug}&rdquo;.</p>
        <Link to="/tools" className="inline-block tn-btn-primary px-5 py-2.5 rounded-xl text-xs font-semibold">
          Browse All Tools
        </Link>
      </div>
    );
  }

  return (
    <ToolPageShell tool={tool}>
      {renderToolWorkspace(tool.slug)}
    </ToolPageShell>
  );
}
