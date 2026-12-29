import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Api from "../../utils/Api";
import SwalHelper from "../../utils/Swal";
import AttachmentManager from "./AttachmentManager";

jest.mock("../../utils/Api", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() },
}));
jest.mock("../../utils/Swal", () => ({
  __esModule: true,
  default: { confirm: jest.fn(), success: jest.fn(), error: jest.fn() },
}));

const URL = "/work-item/invoice/1";
const OLD = [{ id_attachment: 7, file_name: "lama.pdf", file_url: "x" }];
const NEW = [{ id_attachment: 8, file_name: "baru.pdf", file_url: "y" }];
const file = (name) => new File(["x"], name, { type: "application/pdf" });

const setup = (props) => {
  const onChange = jest.fn();
  render(
    <AttachmentManager
      url={URL}
      attachments={OLD}
      accept=".pdf"
      onChange={onChange}
      onPreview={jest.fn()}
      {...props}
    />,
  );
  return onChange;
};

beforeEach(() => {
  jest.resetAllMocks();
  Api.get.mockResolvedValue({ data: { data: { attachments: NEW } } });
  Api.post.mockResolvedValue({ data: {} });
  Api.put.mockResolvedValue({ data: {} });
  SwalHelper.confirm.mockResolvedValue(true);
});

test("closed: bisa tambah banyak file, tidak bisa hapus", async () => {
  const onChange = setup({ closed: true });

  expect(screen.queryByText("Hapus")).toBeNull();

  fireEvent.change(screen.getByLabelText("Tambah Lampiran"), {
    target: { files: [file("a.pdf"), file("b.pdf")] },
  });

  await waitFor(() => expect(onChange).toHaveBeenCalledWith(NEW));
  expect(Api.post.mock.calls[0][0]).toBe(`${URL}/attachments`);
  expect(Api.post.mock.calls[0][1].getAll("document")).toHaveLength(2);
  await waitFor(() => expect(SwalHelper.success).toHaveBeenCalled());
});

test("ganti hanya mengirim lampiran yang dipilih", async () => {
  const onChange = setup({ closed: true });

  fireEvent.change(screen.getByLabelText("Ganti lama.pdf"), {
    target: { files: [file("baru.pdf")] },
  });

  await waitFor(() => expect(onChange).toHaveBeenCalledWith(NEW));
  expect(Api.put.mock.calls[0][0]).toBe(`${URL}/attachments/7`);
  await waitFor(() => expect(SwalHelper.success).toHaveBeenCalled());
});

test("belum closed: tombol hapus tersedia", () => {
  setup();
  expect(screen.getByText("Hapus")).toBeTruthy();
});
